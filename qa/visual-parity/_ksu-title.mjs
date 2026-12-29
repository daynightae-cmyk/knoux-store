// Verify the Software hero title direction fix + unified sky on /products.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const out = resolve('qa/visual-parity/ksu-title-check');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
await page.goto('http://127.0.0.1:3457/products?splash=off', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2500);
// Scroll the ksu section into view so the runtime split runs
const ksu = await page.$('[data-ksu]');
if (ksu) await ksu.scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);
const title = await page.evaluate(() => {
  const el = document.querySelector('.ksu-h-title');
  if (!el) return null;
  const text = el.textContent;
  const dir = getComputedStyle(el).direction;
  const chars = el.querySelectorAll('.ksu-char').length;
  const words = el.querySelectorAll('.ksu-cw').length;
  return { text, dir, chars, words, visible: getComputedStyle(el).display !== 'none' };
});
await page.screenshot({ path: resolve(out, 'ksu-hero-1672.png') });
console.log(JSON.stringify(title));
await browser.close();