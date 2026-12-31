import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://127.0.0.1:3311';
const browser = await chromium.launch();
for (const [width, height] of [[820, 1180], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { localStorage.setItem('knoux_seen', '1'); localStorage.setItem('knoux.sentinel.language', 'en'); });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/contact`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  const info = await page.evaluate(() => {
    const c = document.querySelector('.store-starfield');
    if (!c) return { missing: true };
    const r = c.getBoundingClientRect();
    const cs = getComputedStyle(c);
    const chain = [];
    for (let el = c.parentElement; el; el = el.parentElement) chain.push(el.tagName + '.' + (typeof el.className === 'string' ? el.className : ''));
    return {
      rect: [Math.round(r.width), Math.round(r.height)],
      display: cs.display, position: cs.position, motion: c.getAttribute('data-motion'), phase: c.getAttribute('data-starfield-phase'),
      unified: document.querySelectorAll('.kx-unified-sky').length, cosmic: document.querySelectorAll('.dev-cosmic-field').length,
      chain: chain.slice(0, 4),
      parentDisplay: c.parentElement ? getComputedStyle(c.parentElement).display : null,
    };
  });
  console.log(width + 'x' + height, JSON.stringify(info));
  await ctx.close();
}
await browser.close();
