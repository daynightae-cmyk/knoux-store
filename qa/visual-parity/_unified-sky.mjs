// Capture the unified sky on public routes + lock-guard routes.
// Usage: node qa/visual-parity/_unified-sky.mjs [outDir]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const out = resolve(process.argv[2] || 'qa/visual-parity/unified-sky');
mkdirSync(out, { recursive: true });

const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/growth', name: 'growth' },
  { path: '/products', name: 'products' },
  { path: '/creative', name: 'creative' },
  { path: '/web', name: 'web' },
  { path: '/contact', name: 'contact' },
  { path: '/wordpress', name: 'wordpress-lock' },
  { path: '/build', name: 'build-shell' },
];

const browser = await chromium.launch();
const results = [];
for (const route of ROUTES) {
  const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
  const errors = [];
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', (err) => errors.push(String(err)));
  try {
    await page.goto(`http://127.0.0.1:3457${route.path}?splash=off`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2500);
    const sky = await page.evaluate(() => {
      const unified = document.querySelector('.kx-unified-sky');
      const root = document.querySelector('.store-starfield');
      const dev = document.querySelector('.dev-cosmic-field');
      return {
        unified: Boolean(unified),
        unifiedVisible: unified ? getComputedStyle(unified).display !== 'none' && unified.getBoundingClientRect().height > 0 : false,
        rootStarfield: Boolean(root),
        rootHidden: root ? getComputedStyle(root).display === 'none' : null,
        devField: Boolean(dev),
      };
    });
    await page.screenshot({ path: resolve(out, `${route.name}-1672.png`) });
    results.push({ route: route.path, name: route.name, status: 'ok', ...sky, errors: errors.slice(0, 5) });
  } catch (err) {
    results.push({ route: route.path, name: route.name, status: 'error', error: String(err).slice(0, 200), errors: errors.slice(0, 5) });
  }
  await page.close();
}
await browser.close();
console.log(JSON.stringify(results, null, 2));