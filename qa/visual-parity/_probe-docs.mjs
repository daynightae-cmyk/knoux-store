// Probe the docs reader: geometry + pagination state at one viewport.
// usage: node qa/visual-parity/_probe-docs.mjs <w> <h> [shot.png]
import { chromium } from '@playwright/test';
const [w, h, shot] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: Number(w), height: Number(h) }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { localStorage.setItem('knoux.sentinel.language', 'en'); sessionStorage.setItem('knoux-splash-seen', '1'); sessionStorage.setItem('knoux-build-boot', '1'); } catch {} });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
await page.goto('http://127.0.0.1:3337/build/docs', { waitUntil: 'domcontentloaded', timeout: 90000 }).catch((e) => errors.push(String(e).slice(0, 120)));
await page.waitForFunction(() => !document.querySelector('.r3-main-loading'), { timeout: 30000 }).catch(() => {});
await page.waitForFunction(() => Boolean(document.querySelector('article[class*="__markdown"]:not([class*="__probe"])')) || Boolean(document.querySelector('[class*="__locked"]')), { timeout: 45000 }).catch(() => {});
await page.waitForTimeout(1800);
const data = await page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return {
      rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
      scroll: [el.scrollWidth, el.scrollHeight], client: [el.clientWidth, el.clientHeight],
      overflow: `${s.overflowX}/${s.overflowY}`, display: s.display, text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 90),
    };
  };
  const art = document.querySelector('article[class*="__markdown"]:not([class*="__probe"])');
  return {
    doc: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
    viewport: [innerWidth, innerHeight],
    dir: document.documentElement.dir || getComputedStyle(document.body).direction,
    desk: pick('[class*="__desk"]'),
    panels: [...document.querySelectorAll('[class*="__desk"] > section')].map((p) => { const r = p.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }),
    bodies: [...document.querySelectorAll('[class*="__desk"] > section > .dev-panel__body')].map((b) => { const r = b.getBoundingClientRect(); return { rect: [Math.round(r.width), Math.round(r.height)], scroll: [b.scrollWidth, b.scrollHeight], client: [b.clientWidth, b.clientHeight] }; }),
    indexBox: pick('[class*="__indexBox"]'),
    indexButtons: document.querySelectorAll('[class*="__indexBox"] button').length,
    pagerTexts: [...document.querySelectorAll('[class*="__pager"]')].map((p) => (p.textContent || '').trim().replace(/\s+/g, ' ')),
    article: pick('article[class*="__markdown"]:not([class*="__probe"])'),
    articleScroll: art ? [art.scrollWidth, art.scrollHeight, art.clientWidth, art.clientHeight] : null,
    blocks: document.querySelectorAll('article[class*="__markdown"]:not([class*="__probe"]) > *').length,
    probe: pick('[class*="__probe"]'),
    outline: pick('nav[class*="__outline"]'),
    locked: Boolean(document.querySelector('[class*="__locked"]')),
    host: (document.querySelector('[class*="__host"]')?.textContent || '').trim().slice(0, 80),
  };
});
console.log(JSON.stringify(data, null, 1));
if (errors.length) console.log('ERRORS', errors);
if (shot) await page.screenshot({ path: shot });
await browser.close();
