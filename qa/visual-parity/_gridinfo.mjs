import { chromium } from 'playwright';

const route = process.argv[2] || 'build/free-ai-universe';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => {
  try { sessionStorage.setItem('knoux-splash-seen', '1'); sessionStorage.setItem('knoux-build-boot', '1'); } catch {}
});
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3337/' + route.replace(/^\/+/, ''), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
const out = await page.evaluate(() => {
  const res = [];
  const grid = document.querySelector('[class*="overviewGrid"]');
  if (grid) {
    res.push({ el: 'grid', cols: getComputedStyle(grid).gridTemplateColumns, w: grid.clientWidth });
    for (const ch of grid.children) {
      const r = ch.getBoundingClientRect();
      res.push({ el: ch.tagName.toLowerCase() + '.' + (ch.className || '').toString().split(' ')[0], x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), clientH: ch.clientHeight, scrollH: ch.scrollHeight, overflowY: getComputedStyle(ch).overflowY });
    }
  }
  return res;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
