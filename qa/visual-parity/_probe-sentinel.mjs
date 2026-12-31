import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:3311';
const browser = await chromium.launch();
for (const [width, height] of [[820, 1180], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { localStorage.setItem('knoux_seen', '1'); localStorage.setItem('knoux.sentinel.language', 'en'); });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/solutions`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await page.locator('[data-sentinel-launcher] button').first().click();
  await page.waitForTimeout(600);
  const info = await page.evaluate(() => {
    const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), right: Math.round(r.right) }; };
    const sentinel = document.querySelector('[data-sentinel-launcher]');
    const bubble = document.querySelector('[data-sentinel-bubble]');
    const btns = [...document.querySelectorAll('[data-sentinel-bubble] button')].map(b => ({ text: (b.textContent || '').trim().slice(0, 26), r: rect(b), pe: getComputedStyle(b).pointerEvents }));
    return { vw: innerWidth, vh: innerHeight, sentinel: rect(sentinel), sentinelStyle: sentinel ? { transform: getComputedStyle(sentinel).transform, contain: getComputedStyle(sentinel).contain, pos: getComputedStyle(sentinel).position } : null, bubble: rect(bubble), bubbleStyle: bubble ? { overflow: getComputedStyle(bubble).overflowY, maxH: getComputedStyle(bubble).maxHeight, bottom: getComputedStyle(bubble).bottom, pos: getComputedStyle(bubble).position } : null, btns };
  });
  console.log('=====', width + 'x' + height, JSON.stringify(info, null, 1));
  await ctx.close();
}
await browser.close();
