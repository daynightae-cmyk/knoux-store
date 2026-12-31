import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://127.0.0.1:3311';
const routes = (process.argv[3] || '/build/market').split(',');
const width = Number(process.argv[4] || 1280);
const height = Number(process.argv[5] || 800);
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width, height } });
await context.addInitScript(() => {
  localStorage.setItem('knoux_seen', '1');
  localStorage.setItem('knoux.sentinel.language', 'en');
});
if (process.env.PROBE_OPERATOR === '1') {
  await context.addCookies([{ name: 'knoux-e2e-operator', value: '1', url: 'http://127.0.0.1:3311' }]);
}
const page = await context.newPage();
for (const route of routes) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  const m = await page.evaluate(() => {
    const doc = document.documentElement;
    const offenders = [];
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > doc.clientWidth + 1 || r.left < -1) {
        const path = [];
        let p = el;
        for (let i = 0; i < 5 && p; i++, p = p.parentElement) path.push(p.tagName.toLowerCase() + (p.id ? '#' + p.id : '') + (typeof p.className === 'string' && p.className ? '.' + p.className.trim().split(/\s+/).slice(0, 2).join('.') : ''));
        offenders.push({ path: path.join(' < '), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), overflowX: getComputedStyle(el).overflowX, pos: getComputedStyle(el).position });
      }
    }
    // pick the deepest/smallest-width offenders and widest right offenders
    offenders.sort((a, b) => b.right - a.right);
    return { overflow: doc.scrollWidth - doc.clientWidth, scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, count: offenders.length, top: offenders.slice(0, 10), narrow: [...offenders].sort((a, b) => a.w - b.w).slice(0, 8) };
  });
  console.log('=====', route, width + 'x' + height, 'overflow', m.overflow, 'count', m.count);
  for (const o of m.top) console.log('  WIDE', JSON.stringify(o));
  for (const o of m.narrow) console.log('  NARROW', JSON.stringify(o));
}
await browser.close();
