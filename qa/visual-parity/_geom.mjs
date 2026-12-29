// Dump geometry of selected elements at a viewport.
// Usage: node qa/visual-parity/_geom.mjs <path> <w> <h> <css selector> [selector...]
import { chromium } from 'playwright';

const [path, w, h, ...selectors] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: Number(w), height: Number(h) }, reducedMotion: 'reduce' });
const lang = process.env.KNOUX_LANG || '';
await ctx.addInitScript((l) => {
  try {
    if (l) localStorage.setItem('knoux.sentinel.language', l);
    sessionStorage.setItem('knoux-splash-seen', '1');
    sessionStorage.setItem('knoux-build-boot', '1');
  } catch {}
}, lang);
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3337' + path, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
await page.waitForFunction(() => !document.querySelector('.r3-main-loading'), { timeout: 30000 }).catch(() => {});
await page.waitForSelector('.bo-pane__body', { timeout: 12000 }).catch(() => {});
await page.waitForTimeout(2600);
const data = await page.evaluate((sels) => {
  const out = {};
  for (const sel of sels) {
    const els = [...document.querySelectorAll(sel)];
    out[sel] = els.slice(0, 4).map((el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        cls: typeof el.className === 'string' ? el.className.trim().slice(0, 80) : '',
        text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50),
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom) },
        scroll: { h: el.scrollHeight, w: el.scrollWidth, ch: el.clientHeight, cw: el.clientWidth },
        overflow: `${s.overflowX}/${s.overflowY}`,
        display: s.display,
      };
    });
  }
  return out;
}, selectors);
console.log(JSON.stringify(data, null, 1));
await browser.close();