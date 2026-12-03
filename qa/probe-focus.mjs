/**
 * Focus-order probe.
 *
 * `e2e/accessibility.spec.ts` presses Tab fifteen times and then asserts that
 * whatever holds focus shows a visible focus ring. On `/build` that assertion
 * failed intermittently in CI (runs 46842810612 and 47006993017) — the same
 * route, the same width, a different outcome.
 *
 * A fixed number of Tab presses lands on "the fifteenth focusable element",
 * which is only a stable thing if the page's focus order is stable. This
 * probe records every stop and its computed focus styles, so the element that
 * actually receives focus can be identified instead of guessed at.
 *
 *   node qa/probe-focus.mjs --base http://127.0.0.1:3317 --route /build --runs 5
 */
import { chromium, devices } from 'playwright';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://127.0.0.1:3317' },
    route: { type: 'string', default: '/build' },
    runs: { type: 'string', default: '5' },
    profile: { type: 'string', default: 'mobile' },
  },
});

const PROFILES = {
  desktop: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
  tablet: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 } },
  mobile: { ...devices['Pixel 7'] },
};

const browser = await chromium.launch({ headless: true });
const runs = Number(values.runs);
const routes = values.route === 'all'
  ? ['/', '/build', '/login', '/contact', '/products', '/wordpress/plugins', '/growth', '/creative']
  : [values.route];

for (const route of routes) {
for (let run = 1; run <= runs; run += 1) {
  const context = await browser.newContext({ ...PROFILES[values.profile], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${values.base}${route}`, { waitUntil: 'domcontentloaded' });

  const stops = [];
  await page.keyboard.press('Tab');
  for (let step = 0; step < 14; step += 1) {
    const stop = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;
      const style = getComputedStyle(element);
      const noOutline = style.outlineStyle === 'none' || style.outlineWidth === '0px';
      const hasShadow = style.boxShadow !== 'none';
      const classes = typeof element.className === 'string' ? element.className : '';
      return {
        tag: element.tagName.toLowerCase(),
        label: (element.getAttribute('aria-label') || element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 48),
        classes: classes.trim().split(/\s+/).slice(0, 4).join('.'),
        outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`,
        boxShadow: style.boxShadow === 'none' ? 'none' : 'present',
        visibleIndicator: !noOutline || hasShadow,
      };
    });
    if (stop) stops.push(stop);
    await page.keyboard.press('Tab');
  }

  const final = stops[stops.length - 1];
  const withoutIndicator = stops.filter((stop) => !stop.visibleIndicator);
  const activeAtEnd = await page.evaluate(() => {
    const element = document.activeElement;
    if (!element) return { where: 'null' };
    if (element === document.body) return { where: 'body' };
    const style = getComputedStyle(element);
    const noOutline = style.outlineStyle === 'none' || style.outlineWidth === '0px';
    const hasShadow = style.boxShadow !== 'none';
    const classes = typeof element.className === 'string' ? element.className : '';
    return {
      where: element.tagName.toLowerCase(),
      label: (element.getAttribute('aria-label') || element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 48),
      classes: classes.trim().split(/\s+/).slice(0, 4).join('.'),
      outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`,
      boxShadow: style.boxShadow === 'none' ? 'none' : style.boxShadow.slice(0, 90),
      visibleIndicator: !noOutline || hasShadow,
      href: element.getAttribute('href'),
      type: element.getAttribute('type'),
      tabIndex: element.getAttribute('tabindex'),
    };
  });
  console.log(
    JSON.stringify(
      {
        run,
        route,
        profile: values.profile,
        stopCount: stops.length,
        activeAfterWalk: activeAtEnd,
        everyStopHasIndicator: withoutIndicator.length === 0,
        stopsWithoutIndicator: withoutIndicator.map((stop) => `${stop.tag}.${stop.classes || '-'}`),
        finalStop: final,
        passes: Boolean(final && final.visibleIndicator),
      },
      null,
      2,
    ),
  );
  await context.close();
}
}

await browser.close();
