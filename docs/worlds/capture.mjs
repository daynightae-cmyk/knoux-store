/**
 * KNOuX Worlds — evidence capture.
 *
 * Captures every public route that owns a world (or an entry in one) at the two
 * reference widths from the Worlds brief: 1440 and 390 CSS pixels. Full-page
 * screenshots, after a slow scroll through the document so reveal blocks have
 * had their intersection callback.
 *
 * Usage:
 *   npx next start -p 3311 -H 127.0.0.1        # against the built .next
 *   node docs/worlds/capture.mjs --out docs/worlds/before
 *
 * The script writes <route>-<width>.png and prints console errors per route so
 * the "no console errors" requirement is evidence, not memory.
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const arg = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index > 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
};

const out = resolve(process.cwd(), arg('out', join(here, 'before')));
const base = (process.env.WORLDS_BASE_URL ?? 'http://127.0.0.1:3311').replace(/\/$/, '');

/** World routes from the Worlds brief (section 6) plus the institution pages. */
export const WORLD_ROUTES = [
  '/',
  '/products',
  '/web',
  '/creative',
  '/solutions',
  '/growth',
  '/growth/google-ads',
  '/growth/meta-ads',
  '/growth/social',
  '/growth/content',
  '/growth/seo',
  '/wordpress',
  '/wordpress/patterns',
  '/wordpress/plugins',
  '/wordpress/themes',
  '/wordpress/blocks',
  '/wordpress/solutions',
  '/wordpress/starter-sites',
  '/labs',
  '/work',
  '/engineering',
  '/about',
  '/contact',
  '/store',
  '/signal',
  '/build',
  '/command/creative',
];

const VIEWPORTS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '390', width: 390, height: 844 },
];

const fileFor = (route) => (route === '/' ? 'home' : route.replace(/^\//, '').replace(/\//g, '-'));

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let failures = 0;

for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  for (const route of WORLD_ROUTES) {
    errors.length = 0;
    const response = await page.goto(`${base}${route}`, { waitUntil: 'load', timeout: 90_000 });
    await page.waitForTimeout(900);
    // Walk the document so IntersectionObserver reveal blocks paint, then
    // return to the top before the full-page capture.
    await page.evaluate(async () => {
      const step = Math.max(320, Math.round(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 70));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(350);
    const file = join(out, `${fileFor(route)}-${viewport.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const status = response?.status() ?? 0;
    if (status !== 200 || errors.length > 0) failures += 1;
    console.log(`${viewport.name} ${route} status=${status} errors=${errors.length}${errors.length ? ` :: ${errors[0]}` : ''}`);
  }
  await context.close();
}

await browser.close();
console.log(`capture complete: ${WORLD_ROUTES.length * VIEWPORTS.length} images → ${out}; routes with errors/non-200: ${failures}`);
process.exit(failures > 0 ? 1 : 0);
