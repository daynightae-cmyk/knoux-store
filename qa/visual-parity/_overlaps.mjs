import { chromium } from 'playwright';

const route = process.argv[2] || 'build/free-ai-universe';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => {
  try {
    sessionStorage.setItem('knoux-splash-seen', '1');
    sessionStorage.setItem('knoux-build-boot', '1');
  } catch {}
});
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3337/' + route.replace(/^\/+/, ''), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);

const report = await page.evaluate(() => {
  const IMPORTANT = 'button, a[href], input, select, textarea, [role="button"], [role="tab"], h1, h2, h3, [data-region], [data-primary-cta]';
  const vis = Array.from(document.querySelectorAll(IMPORTANT)).filter((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[aria-hidden="true"]');
  });
  const out = [];
  for (let i = 0; i < vis.length; i++) {
    for (let j = i + 1; j < vis.length; j++) {
      const a = vis[i], b = vis[j];
      if (a.contains(b) || b.contains(a)) continue;
      const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
      const w = Math.min(ar.right, br.right) - Math.max(ar.left, br.left);
      const h = Math.min(ar.bottom, br.bottom) - Math.max(ar.top, br.top);
      if (w > 4 && h > 4) {
        const desc = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + (el.className || '').toString().split(' ').filter(Boolean).slice(0, 2).join('.');
        out.push({
          a: desc(a), b: desc(b),
          aText: (a.textContent || '').trim().slice(0, 30),
          bText: (b.textContent || '').trim().slice(0, 30),
          area: Math.round(w * h),
          aRect: [Math.round(ar.left), Math.round(ar.top), Math.round(ar.width), Math.round(ar.height)],
          bRect: [Math.round(br.left), Math.round(br.top), Math.round(br.width), Math.round(br.height)],
          aParent: a.parentElement ? a.parentElement.tagName.toLowerCase() + '.' + (a.parentElement.className || '').toString().split(' ')[0] : '',
          bParent: b.parentElement ? b.parentElement.tagName.toLowerCase() + '.' + (b.parentElement.className || '').toString().split(' ')[0] : '',
        });
      }
    }
  }
  return out.slice(0, 20);
});
console.log(JSON.stringify(report, null, 1));
await browser.close();
