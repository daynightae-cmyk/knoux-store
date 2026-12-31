import { chromium } from 'playwright';
import fs from 'node:fs';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
for (const [width, height] of [[1672,941],[1366,768],[390,844]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] [class*="statRow"]', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2000);
  const r = await page.evaluate(() => {
    const rr = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const dock = [...document.querySelectorAll('[class*="dock"]')].filter(e => getComputedStyle(e).position === 'fixed').map(e => ({ cls: e.className.slice(0, 50), rect: rr(e) }));
    const mascots = [...document.querySelectorAll('[class*="dock"] *')].filter(e => e.getBoundingClientRect().width > 10).map(e => ({ cls: (e.getAttribute('class')||'').split(' ')[0].slice(0,40), rect: rr(e) })).slice(0, 12);
    const uni = document.querySelector('section[class*="universe"]');
    const ct = uni?.querySelector('[class*="cinemaToggle"]');
    const warp = document.querySelector('.r3-warp');
    const stack = uni?.querySelector('[class*="stack"]');
    return { dock, mascots, cinema: rr(ct), warp: rr(warp), uni: rr(uni), stack: rr(stack), vw: innerWidth, vh: innerHeight };
  });
  console.log(width + 'x' + height, JSON.stringify(r));
  if (width === 1672) fs.writeFileSync('qa/visual-parity/_dock-probe.json', JSON.stringify(r, null, 1));
  await ctx.close();
}
await browser.close();
