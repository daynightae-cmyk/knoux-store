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
  let el = document.querySelector('[class*="stack"]');
  while (el && el !== document.documentElement) {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    res.push({
      el: el.tagName.toLowerCase() + '.' + (el.className || '').toString().split(' ').filter(Boolean).slice(0, 2).join('.'),
      h: Math.round(r.height), clientH: el.clientHeight,
      height: s.height, display: s.display, gridRows: s.gridTemplateRows, minH: s.minHeight, flex: s.flex,
    });
    el = el.parentElement;
  }
  return res;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
