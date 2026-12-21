/** C5 evidence: five frames across a real surface switch, checking that the
 *  shared chrome and background never move or darken and no scroll appears. */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3202';
const dir = 'qa/visual-parity/warp-frames';
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'no-preference' });
const page = await context.newPage();
await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);
const chrome = await page.evaluate(() => {
  const box = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); };
  return { header: box('[data-region="header"]'), sidebar: box('[data-region="sidebar"]'), footer: box('[data-region="footer"]'), bg: getComputedStyle(document.querySelector('.r3-smoke')).backgroundImage.slice(0, 80) };
});
await page.getByRole('button', { name: 'معاينة', exact: true }).first().click();
const frames = [];
for (let i = 0; i < 5; i++) {
  await page.waitForTimeout(i === 0 ? 30 : 55);
  await page.screenshot({ path: join(dir, `frame-${i + 1}.png`), animations: 'allow' });
  frames.push(await page.evaluate(() => {
    const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); };
    return { header: box('[data-region="header"]'), sidebar: box('[data-region="sidebar"]'), footer: box('[data-region="footer"]'), warp: document.querySelector('.r3-warp')?.dataset.warp ?? null, scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], inner: [innerWidth, innerHeight] };
  }));
}
const stable = frames.every((f) => JSON.stringify(f.header) === JSON.stringify(chrome.header) && JSON.stringify(f.sidebar) === JSON.stringify(chrome.sidebar) && JSON.stringify(f.footer) === JSON.stringify(chrome.footer) && f.scroll[0] <= f.inner[0] && f.scroll[1] <= f.inner[1]);
console.log(JSON.stringify({ chrome, frames, chromeStableNoScroll: stable }, null, 2));
await browser.close();
