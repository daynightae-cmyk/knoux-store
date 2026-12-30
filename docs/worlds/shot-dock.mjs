/**
 * KNOuX Worlds — dock + ledger evidence shots for the Foundry.
 *
 * Usage:
 *   node docs/worlds/shot-dock.mjs --out docs/worlds/after/products-ar-desktop --lang ar --width 1440 --height 900
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const arg = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index > 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
};
const out = resolve(process.cwd(), arg('out', 'docs/worlds/after/products-ar-desktop'));
const lang = arg('lang', 'ar');
const width = Number(arg('width', '1440'));
const height = Number(arg('height', '900'));
const base = (process.env.WORLDS_BASE_URL ?? 'http://127.0.0.1:3311').replace(/\/$/, '');

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width, height },
  reducedMotion: 'reduce',
  storageState: {
    cookies: [],
    origins: [
      {
        origin: base,
        localStorage: [
          { name: 'knoux_seen', value: '1' },
          { name: 'knoux.sentinel.language', value: lang },
        ],
      },
    ],
  },
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});
await page.goto(`${base}/products`, { waitUntil: 'load', timeout: 90_000 });
await page.waitForTimeout(900);

// 1. Dock (time handle) in view.
await page.locator('#foundry-pour').scrollIntoViewIfNeeded();
await page.evaluate(() => window.scrollBy(0, -160));
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/dock.png` });

// 2. Drag the handle to 30 (alloy), then select the release-candidate ingot.
const handle = page.locator('#foundry-pour');
await handle.fill('30');
await page.waitForTimeout(300);
const alloy = await handle.getAttribute('aria-valuetext');
await page.locator('button[aria-label="KNOuX Clipboard AI"]').click();
await page.waitForTimeout(400);
const afterSelect = {
  value: await handle.inputValue(),
  valueText: await handle.getAttribute('aria-valuetext'),
};

// 3. Open the ledger drawer and capture it.
const drawer = page.locator('button[aria-controls="foundry-ledger"]');
await drawer.scrollIntoViewIfNeeded();
await drawer.click();
await page.waitForTimeout(800);
await page.locator('#foundry-ledger').scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/drawer.png` });

const facts = await page.evaluate(() => {
  const drawerButton = [...document.querySelectorAll('button[aria-controls="foundry-ledger"]')][0];
  const ledger = document.querySelector('#foundry-ledger');
  const clip = ledger?.parentElement?.parentElement;
  const range = document.querySelector('#foundry-pour');
  const track = range ? getComputedStyle(range) : null;
  return {
    drawerExpanded: drawerButton?.getAttribute('aria-expanded') ?? null,
    ledgerHeight: clip ? clip.clientHeight : -1,
    ledgerInert: ledger?.hasAttribute('inert') ?? null,
    ledgerRows: ledger ? ledger.querySelectorAll('tbody tr').length : 0,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    rangeDir: track?.direction ?? null,
    canvasCount: document.querySelectorAll('[data-world-stage] canvas').length,
  };
});

await page.screenshot({ path: `${out}/full.png`, fullPage: true });
console.log(JSON.stringify({ out, lang, width, height, alloy, afterSelect, facts, errors }, null, 1));
await browser.close();
process.exit(errors.length > 0 ? 1 : 0);
