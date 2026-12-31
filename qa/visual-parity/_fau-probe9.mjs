import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForSelector('section[class*="universe"] [class*="heroBand"]', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(1800);
await page.evaluate(() => {
  const uni = document.querySelector('section[class*="universe"]');
  const stack = uni.querySelector('[class*="stack"]');
  const hb = uni.querySelector('[class*="heroBand"]');
  const hero = hb.querySelector(':scope > [class*="hero"]');
  window.__t = { uni, stack, hb, hero };
  window.__m = (label) => { const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.height), Math.round(b.width)]; }; return label + ' stack(a=stack auto rows)=' + JSON.stringify(r(stack)) + ' hb=' + JSON.stringify(r(hb)) + ' hero=' + JSON.stringify(r(hero)) + ' rows=' + getComputedStyle(stack).gridTemplateRows.slice(0,80); };
  window.__log = [window.__m('base')];
  document.getElementById('__probe-style')?.remove();
  const add = (css) => { const s = document.createElement('style'); s.id = '__probe-style'; s.textContent = css; document.head.appendChild(s); return window.__m(css.slice(0, 90)); };
  window.__add = add;
});
const tests = [
  '.free-ai-universe-module__prxrcq__universe[data-view="overview"] > .free-ai-universe-module__prxrcq__stack{grid-template-rows:max-content max-content max-content 320px!important}',
  '.free-ai-universe-module__prxrcq__universe[data-view="overview"] > .free-ai-universe-module__prxrcq__stack{display:block!important}',
  '.free-ai-universe-module__prxrcq__universe[data-view="overview"] > .free-ai-universe-module__prxrcq__stack .free-ai-universe-module__prxrcq__heroBand{display:block!important}',
];
for (const css of tests) {
  const out = await page.evaluate((c) => { document.getElementById('__probe-style')?.remove(); return window.__add(c); }, css);
  console.log(out);
}
await browser.close();
