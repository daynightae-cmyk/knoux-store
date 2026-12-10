import { chromium, devices } from 'playwright';
const base = 'http://127.0.0.1:4471';
const out = [];
const browser = await chromium.launch();
for (const [name, ctxOpts] of [['mobile', devices['Pixel 7']], ['desktop', { viewport: { width: 1440, height: 900 } }]]) {
  const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  for (const route of ['/build', '/build/platform']) {
    await page.goto(base + route, { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    const m = await page.evaluate(() => {
      const bar = document.querySelector('[class*="statusBar"]');
      if (!bar) return { found: false };
      const cs = getComputedStyle(bar);
      const r = bar.getBoundingClientRect();
      const over = [...bar.querySelectorAll('[class*="statusBarValue"],[class*="statusBarLabel"]')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent.trim());
      return {
        found: true, overflowY: cs.overflowY, overflowX: cs.overflowX,
        scrollableY: bar.scrollHeight > bar.clientHeight + 1,
        scrollableX: bar.scrollWidth > bar.clientWidth + 1,
        geometry: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        viewport: { w: window.innerWidth, h: window.innerHeight },
        clippedChildren: over,
      };
    });
    out.push({ name, route, ...m });
  }
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 2));
