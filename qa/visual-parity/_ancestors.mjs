// Print ancestor chain + sizes for a selector at a viewport (compact one-line each).
// usage: node qa/visual-parity/_ancestors.mjs <path> <w> <h> <selector>
import { chromium } from '@playwright/test';
const [p, w, h, sel] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: Number(w), height: Number(h) }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { localStorage.setItem('knoux.sentinel.language', 'en'); sessionStorage.setItem('knoux-splash-seen', '1'); sessionStorage.setItem('knoux-build-boot', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3337' + p, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
await page.waitForFunction(() => !document.querySelector('.r3-main-loading'), { timeout: 30000 }).catch(() => {});
await page.waitForTimeout(2500);
const data = await page.evaluate((selector) => {
  let el = document.querySelector(selector);
  if (!el) return { error: 'not found', url: location.href };
  const chain = [];
  while (el && el !== document.documentElement) {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    chain.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className).trim().split(/\s+/).slice(0, 3).join('.')} rect=${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)}x${Math.round(r.height)} scroll=${el.scrollWidth}x${el.scrollHeight} client=${el.clientWidth}x${el.clientHeight} disp=${s.display} ov=${s.overflowX}/${s.overflowY} rows=${s.gridTemplateRows} pos=${s.position} h=${s.height}`);
    el = el.parentElement;
  }
  return { doc: `${document.documentElement.scrollWidth}x${document.documentElement.scrollHeight}`, chain };
}, sel);
console.log('doc', data.doc);
for (const line of data.chain || []) console.log(line);
if (data.error) console.log(data.error);
await browser.close();
