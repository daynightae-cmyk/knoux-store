/**
 * Responsive evidence for the Market + Agents surfaces: for each viewport it
 * records document width vs client width, page errors, console errors and any
 * element wider than the viewport, then writes one screenshot per pair.
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const base = process.argv[2] ?? 'http://localhost:3400';
const out = process.argv[3] ?? 'K:/Knoux Projects/KNOuX Store/refwork/market-agents-shots/responsive';
mkdirSync(out, { recursive: true });

const routes = [
  '/build/market',
  '/build/market/catalog',
  '/build/market/library',
  '/build/market/studio',
  '/build/market/remix',
  '/build/market/templates/saas-launch',
  '/build/agents',
  '/build/agents/studio',
  '/build/agents/workflows',
  '/build/agents/architect',
];
const viewports = [
  { width: 1920, height: 1080 },
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 720 },
];

const browser = await chromium.launch();
const rows = [];

for (const route of routes) {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (error) => pageErrors.push(String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    const response = await page.goto(`${base}${route}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    const metrics = await page.evaluate(() => ({
      doc: { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth },
      wide: [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`),
    }));
    rows.push({
      route,
      viewport,
      status: response?.status() ?? 0,
      overflowX: metrics.doc.scrollWidth - metrics.doc.clientWidth,
      wide: metrics.wide,
      pageErrors: pageErrors.length,
      consoleErrors: consoleErrors.filter((line) => !line.includes('401')),
    });
    await page.screenshot({ path: join(out, `${route.replaceAll('/', '_')}-${viewport.width}x${viewport.height}.png`) });
    await context.close();
  }
}

await browser.close();
const bad = rows.filter((row) => row.status !== 200 || row.overflowX > 0 || row.wide.length || row.pageErrors);
console.log(JSON.stringify({ total: rows.length, problems: bad, rows }, null, 1));