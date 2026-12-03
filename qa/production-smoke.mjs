/**
 * Production smoke test.
 *
 * A merge is not a deployment, and a deployment is not a working site. This
 * script talks to the *published* origin — not a local server — and measures
 * what a visitor actually receives.
 *
 * For each route it records the HTTP status, the heading, the document's
 * horizontal overflow at a desktop and a mobile width, the console errors,
 * the uncaught page errors and the failed responses, and writes a screenshot.
 *
 * It also checks that the anonymous read endpoints still refuse an
 * unauthenticated caller. Those refusals are the reason the signed model
 * catalog is empty for a signed-out visitor; a change that made them answer
 * would be a security regression, and it would look like a feature.
 *
 *   node qa/production-smoke.mjs --base https://knoux-store.vercel.app \
 *     --out qa/production/run-1
 */
import { chromium, devices } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'https://knoux-store.vercel.app' },
    out: { type: 'string', default: 'qa/production/latest' },
    expectedSha: { type: 'string', default: '' },
  },
});

/** The eight WordPress and Work routes, plus the surfaces named in the brief. */
const ROUTES = [
  '/wordpress',
  '/wordpress/blocks',
  '/wordpress/patterns',
  '/wordpress/plugins',
  '/wordpress/solutions',
  '/wordpress/starter-sites',
  '/wordpress/themes',
  '/work',
  '/products',
  '/creative',
  '/build/pipeline',
  '/build',
];

/** Read endpoints that must refuse an anonymous caller. */
const ANONYMOUS_REFUSALS = [
  '/api/build/ai/models',
  '/api/build/ai/providers',
  '/api/build/bridge/status',
  '/api/build/context',
  '/api/build/environment',
  '/api/build/git',
  '/api/build/integrations',
  '/api/build/project',
  '/api/build/provider-os',
  '/api/wordpress/operations',
];

const VIEWPORTS = [
  { name: 'desktop', options: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  { name: 'mobile', options: { ...devices['Pixel 7'] } },
];

await mkdir(values.out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const report = {
  base: values.base,
  measuredAt: new Date().toISOString(),
  expectedSha: values.expectedSha || null,
  routes: [],
  refusals: [],
};

for (const route of ROUTES) {
  const record = { route, viewports: [] };
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({ ...viewport.options, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const failedResponses = [];
    page.on('console', (event) => {
      if (event.type() === 'error') consoleErrors.push(event.text());
    });
    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) {
        failedResponses.push({ url: new URL(response.url()).pathname, status: response.status() });
      }
    });

    let status = null;
    let heading = '';
    let overflow = null;
    let error = null;
    try {
      const response = await page.goto(`${values.base}${route}`, { waitUntil: 'load', timeout: 45_000 });
      status = response?.status() ?? null;
      await page.evaluate(async () => {
        await document.fonts?.ready;
        await new Promise((accept) => requestAnimationFrame(() => requestAnimationFrame(accept)));
      });
      heading = (await page.locator('h1').first().textContent().catch(() => ''))?.trim().slice(0, 90) ?? '';
      overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        return doc.scrollWidth - doc.clientWidth;
      });
      const file = join(values.out, `${route.replace(/\//g, '_') || '_home'}-${viewport.name}.png`);
      await page.screenshot({ path: file, fullPage: false });
      record.viewports.push({
        viewport: viewport.name,
        status,
        heading,
        overflow,
        consoleErrors,
        pageErrors,
        failedResponses,
        screenshot: file,
      });
    } catch (caught) {
      error = `${caught.name}: ${caught.message}`;
      record.viewports.push({ viewport: viewport.name, status, heading, overflow, error, consoleErrors, pageErrors, failedResponses });
    }
    await context.close();
  }
  report.routes.push(record);
}

for (const endpoint of ANONYMOUS_REFUSALS) {
  try {
    const response = await fetch(`${values.base}${endpoint}`, { redirect: 'manual' });
    let entries = null;
    try {
      entries = await response.json();
    } catch {
      entries = null;
    }
    report.refusals.push({
      endpoint,
      status: response.status,
      body: entries,
      refused: response.status === 401,
    });
  } catch (caught) {
    report.refusals.push({ endpoint, status: null, error: `${caught.name}: ${caught.message}`, refused: false });
  }
}

await browser.close();

const failures = [];
for (const record of report.routes) {
  for (const viewport of record.viewports) {
    if (viewport.error) failures.push(`${record.route} ${viewport.viewport}: ${viewport.error}`);
    if (viewport.status !== 200) failures.push(`${record.route} ${viewport.viewport}: HTTP ${viewport.status}`);
    if (viewport.overflow > 1) failures.push(`${record.route} ${viewport.viewport}: overflow ${viewport.overflow}px`);
    if (viewport.pageErrors?.length) failures.push(`${record.route} ${viewport.viewport}: page errors ${viewport.pageErrors.join(' | ')}`);
  }
}
for (const refusal of report.refusals) {
  if (!refusal.refused) failures.push(`${refusal.endpoint}: expected 401, got ${refusal.status}`);
}

report.failures = failures;
report.verdict = failures.length === 0 ? 'PASS' : 'FAIL';
await writeFile(join(values.out, 'production-smoke.json'), JSON.stringify(report, null, 2) + '\n');

console.log(`base: ${values.base}`);
console.log(`routes measured: ${report.routes.length} x ${VIEWPORTS.length} viewports`);
console.log(`anonymous refusals honoured: ${report.refusals.filter((r) => r.refused).length}/${report.refusals.length}`);
console.log(`verdict: ${report.verdict}`);
if (failures.length) {
  for (const failure of failures) console.log(`  FAIL ${failure}`);
  process.exitCode = 1;
}
