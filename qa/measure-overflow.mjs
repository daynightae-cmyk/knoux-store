/**
 * Horizontal overflow measurement harness.
 *
 * The Playwright suite in `e2e/routes.spec.ts` asserts a single boolean per
 * route and width: does the document scroll sideways by more than one pixel.
 * That is the right assertion for a regression gate, but it is not enough to
 * diagnose a failure — it names a route and a width, not the element that is
 * overflowing, the box it overflows from, or the computed rule that produced
 * it.
 *
 * This harness measures the same property and records the evidence:
 *
 *   - the exact viewport the browser was given
 *   - `documentElement.scrollWidth` and `documentElement.clientWidth`
 *   - the overflow in pixels
 *   - every element whose border box crosses the viewport edge, with the
 *     computed styles and the ancestor chain that explains why it is there
 *   - a screenshot of the failing page
 *
 * It is deliberately a standalone script rather than a new spec file: it is a
 * diagnostic instrument, not a gate. The gate stays in `e2e/routes.spec.ts`.
 *
 * Usage:
 *   node qa/measure-overflow.mjs --base http://localhost:3311 \
 *     --spec "/products@1280x800" --spec "/creative@1024x768" \
 *     --out qa/overflow/current.json --evidence qa/overflow/current
 */
import { chromium, devices } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:3311' },
    spec: { type: 'string', multiple: true, default: [] },
    out: { type: 'string', default: '' },
    evidence: { type: 'string', default: '' },
    profile: { type: 'string', default: '' },
    headed: { type: 'boolean', default: false },
  },
});

/**
 * The widths and heights the repository's own Playwright projects use.
 *
 * These are read from `playwright.config.ts` and not invented:
 *
 *   desktop  devices['Desktop Chrome'] with viewport 1440x900
 *   tablet   devices['Desktop Chrome'] with viewport 820x1180
 *   mobile   devices['Pixel 7'] unmodified, so its own 412x839 viewport,
 *            2.625 device scale, touch points and Android user agent
 *
 * The mobile project does *not* override the viewport, so it is 412x839 —
 * not the 390x844 of `RESPONSIVE_MATRIX`, which is a separate width sweep.
 */
const PROFILES = {
  desktop: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
  tablet: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 } },
  mobile: { ...devices['Pixel 7'] },
};

/**
 * The same settling rule the spec uses: stylesheets applied, fonts loaded, and
 * the document height stable across two frames. Measuring a page that has not
 * finished arriving produces numbers no visitor ever sees.
 */
async function settleLayout(page) {
  await page
    .waitForFunction(
      () => {
        const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
        return links.every((link) => link.sheet !== null);
      },
      undefined,
      { timeout: 15_000, polling: 100 },
    )
    .catch(() => undefined);
  await page.evaluate(() => document.fonts?.ready).catch(() => undefined);
  await page
    .waitForFunction(
      () => {
        const height = document.documentElement.scrollHeight;
        const state = window;
        if (state.__knouxMeasuredHeight === height) return true;
        state.__knouxMeasuredHeight = height;
        return false;
      },
      undefined,
      { timeout: 8_000, polling: 'raf' },
    )
    .catch(() => undefined);
}

function describe(label, value) {
  return `${label}="${String(value ?? '').slice(0, 120)}"`;
}

/** Collect the evidence from inside the page. */
const MEASURE = () => {
  const doc = document.documentElement;
  const overflow = doc.scrollWidth - doc.clientWidth;
  const limit = doc.clientWidth + 1;

  const describeElement = (element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const classes =
      typeof element.className === 'string' && element.className.trim()
        ? `.${element.className.trim().split(/\s+/).slice(0, 3).join('.')}`
        : '';
    return {
      selector: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${classes}`,
      tag: element.tagName.toLowerCase(),
      className: typeof element.className === 'string' ? element.className : '',
      id: element.id || '',
      rect: {
        left: Math.round(rect.left * 100) / 100,
        right: Math.round(rect.right * 100) / 100,
        width: Math.round(rect.width * 100) / 100,
        height: Math.round(rect.height * 100) / 100,
      },
      computed: {
        position: style.position,
        display: style.display,
        width: style.width,
        minWidth: style.minWidth,
        maxWidth: style.maxWidth,
        marginLeft: style.marginLeft,
        marginRight: style.marginRight,
        paddingLeft: style.paddingLeft,
        paddingRight: style.paddingRight,
        left: style.left,
        right: style.right,
        transform: style.transform,
        overflowX: style.overflowX,
        gridTemplateColumns: style.gridTemplateColumns,
        flex: style.flex,
        whiteSpace: style.whiteSpace,
        fontSize: style.fontSize,
      },
      ancestors: Array.from({ length: 6 }, (_, index) => {
        let node = element.parentElement;
        for (let step = 0; step < index; step += 1) node = node?.parentElement ?? null;
        if (!node) return null;
        const nodeStyle = getComputedStyle(node);
        const nodeRect = node.getBoundingClientRect();
        const nodeClasses =
          typeof node.className === 'string' && node.className.trim()
            ? `.${node.className.trim().split(/\s+/).slice(0, 3).join('.')}`
            : '';
        return {
          selector: `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ''}${nodeClasses}`,
          display: nodeStyle.display,
          width: nodeStyle.width,
          minWidth: nodeStyle.minWidth,
          maxWidth: nodeStyle.maxWidth,
          overflowX: nodeStyle.overflowX,
          gridTemplateColumns: nodeStyle.gridTemplateColumns,
          rect: {
            left: Math.round(nodeRect.left * 100) / 100,
            right: Math.round(nodeRect.right * 100) / 100,
            width: Math.round(nodeRect.width * 100) / 100,
          },
        };
      }).filter(Boolean),
      text: (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 80),
    };
  };

  const offenders = [];
  if (overflow > 1) {
    for (const element of Array.from(document.body.querySelectorAll('*'))) {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (rect.right > limit || rect.left < -1) {
        offenders.push(describeElement(element));
      }
    }
  }

  // The deepest offenders are the ones that own the overflow; an ancestor of a
  // deep offender merely contains it. Sort by DOM depth descending so the
  // first entries are the leaf causes.
  offenders.sort((a, b) => b.ancestors.length - a.ancestors.length);

  return {
    scrollWidth: doc.scrollWidth,
    clientWidth: doc.clientWidth,
    scrollHeight: doc.scrollHeight,
    overflow,
    bodyScrollWidth: document.body.scrollWidth,
    bodyClientWidth: document.body.clientWidth,
    innerWidth: window.innerWidth,
    devicePixelRatio: window.devicePixelRatio,
    offenders: offenders.slice(0, 25),
    offenderCount: offenders.length,
  };
};

/**
 * A spec is `route@WxH` or `route@WxH@profile`.
 *
 * The profile decides the device the browser pretends to be. The repository's
 * own Playwright projects are `desktop` (Desktop Chrome, 1440x900),
 * `tablet` (Desktop Chrome, 820x1180) and `mobile` (a real Pixel 7 profile —
 * touch points, device scale and a mobile user agent). A width alone is not
 * a profile: the Pixel 7 profile at 820x1180 is not the same browser as the
 * tablet profile at 820x1180, and the suite that reported these failures was
 * project-aware.
 */
const specs = values.spec.map((entry) => {
  const [route, size, profile] = entry.split('@');
  const [width, height] = size.split('x').map(Number);
  return { route, width, height, profile: profile || values.profile || 'desktop' };
});

if (!specs.length) {
  console.error('No --spec values supplied. Example: --spec "/products@1280x800@tablet"');
  process.exit(2);
}

const browser = await chromium.launch({ headless: !values.headed });
const results = [];

for (const spec of specs) {
  const profile = spec.profile;
  const context = await browser.newContext({
    ...PROFILES[profile],
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.setViewportSize({ width: spec.width, height: spec.height });

  const requestFailures = [];
  page.on('requestfailed', (request) =>
    requestFailures.push(`${request.method()} ${request.url()} :: ${request.failure()?.errorText ?? 'unknown'}`),
  );
  const consoleErrors = [];
  page.on('pageerror', (error) => consoleErrors.push(String(error)));

  const record = {
    route: spec.route,
    requestedViewport: { width: spec.width, height: spec.height },
    profile,
    url: `${values.base}${spec.route}`,
  };
  try {
    const response = await page.goto(record.url, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    record.status = response?.status() ?? null;
    await settleLayout(page);
    record.actualViewport = page.viewportSize();
    record.measurement = await page.evaluate(MEASURE);
    record.requestFailures = requestFailures;
    record.pageErrors = consoleErrors;

    if (values.evidence && record.measurement.overflow > 1) {
      const safe = spec.route.replace(/^\//, '').replace(/[^\w-]/g, '_') || 'home';
      const file = resolve(values.evidence, `${safe}-${spec.width}x${spec.height}.png`);
      await mkdir(dirname(file), { recursive: true });
      await page.screenshot({ path: file, fullPage: false });
      record.screenshot = file;
    }
  } catch (error) {
    record.error = String(error);
    record.requestFailures = requestFailures;
    record.pageErrors = consoleErrors;
  }

  await context.close();
  results.push(record);

  const m = record.measurement;
  const summary = m
    ? `scrollWidth=${m.scrollWidth} clientWidth=${m.clientWidth} overflow=${m.overflow}px offenders=${m.offenderCount}`
    : `ERROR ${record.error}`;
  console.log(
    `${record.route} @ ${spec.width}x${spec.height} [${profile}] -> ${summary}` +
      (record.status ? ` HTTP ${record.status}` : ''),
  );
}

await browser.close();

const payload = {
  measuredAt: new Date().toISOString(),
  base: values.base,
  results,
};

if (values.out) {
  await mkdir(dirname(resolve(values.out)), { recursive: true });
  await writeFile(resolve(values.out), `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`\nWrote ${values.out}`);
}

const failing = results.filter((r) => !r.measurement || r.measurement.overflow > 1 || r.error);
process.exitCode = failing.length ? 1 : 0;
