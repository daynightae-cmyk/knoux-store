import { chromium } from '@playwright/test';
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'no-preference', storageState: { cookies: [], origins: [] } });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3342/', { waitUntil: 'domcontentloaded', timeout: 120000 });
for (const ms of [50, 300, 800, 1500, 2500, 4000]) {
  await page.waitForTimeout(ms === 50 ? 50 : 500);
  const info = await page.evaluate(() => {
    const els = [...document.querySelectorAll('[data-splash]')];
    return {
      t: performance.now().toFixed(0),
      count: els.length,
      htmlAttr: document.documentElement.getAttribute('data-site-splash'),
      items: els.map((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return { tag: el.tagName, cls: el.className, display: cs.display, opacity: cs.opacity, z: cs.zIndex, rect: [r.x|0, r.y|0, r.width|0, r.height|0], clip: cs.clipPath, text: (el.textContent||'').replace(/\s+/g,' ').trim().slice(0,80) };
      }),
    };
  });
  console.log(JSON.stringify(info));
}
await browser.close();
