import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve('qa/visual-parity/_wip-screen01');
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1670, height: 941 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
const page = await context.newPage();
await page.goto('http://127.0.0.1:3311/build/apps', { waitUntil: 'domcontentloaded' });
await page.waitForLoadState('load', { timeout: 60000 }).catch(() => {});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(3500);

const distances = () => page.evaluate(() => [...document.querySelectorAll('[data-station]')].map((el) => ({
  label: el.getAttribute('data-station'),
  distance: Number(getComputedStyle(el).offsetDistance.replace('%', '')).toFixed(1),
})));

const first = await distances();
await page.screenshot({ path: resolve(out, 'live-orbit-a.png'), fullPage: false });
await page.waitForTimeout(3000);
const second = await distances();
await page.screenshot({ path: resolve(out, 'live-orbit-b.png'), fullPage: false });

console.log('station            t=0      t=+3s   moved');
for (let i = 0; i < first.length; i++) {
  const a = Number(first[i].distance);
  const b = Number(second[i].distance);
  console.log(`${first[i].label.padEnd(18)} ${first[i].distance.padStart(6)}  ${second[i].distance.padStart(6)}  ${(b - a).toFixed(2)}%`);
}
await context.close();
await browser.close();
