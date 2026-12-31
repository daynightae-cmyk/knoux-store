import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForTimeout(3500);
const r = await page.evaluate(() => {
  const rr = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  const dock = [...document.querySelectorAll('[class*="dock"]')].filter(e => getComputedStyle(e).position === 'fixed').map(e => ({ cls: e.className.slice(0, 60), rect: rr(e) }));
  const crect = [...document.querySelectorAll('[class*="cinemaToggle"]')].map(e => ({ cls: e.className.slice(0, 50), rect: rr(e) }));
  const smoke = document.querySelector('.r3-smoke'); const sc = smoke ? getComputedStyle(smoke) : null;
  return { dock, crect, smoke: sc ? { pos: sc.position, rect: rr(smoke), z: sc.zIndex, inset: sc.inset } : null };
});
console.log(JSON.stringify(r));
await ctx.close(); await browser.close();
