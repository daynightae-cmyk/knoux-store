// Diagnose vertical overflow at a given viewport: report elements whose box exceeds the viewport.
// Usage: node qa/visual-parity/_overflow.mjs <path> <w> <h>
import { chromium } from 'playwright';

const path = process.argv[2] || '/build';
const width = Number(process.argv[3] || 768);
const height = Number(process.argv[4] || 1024);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => {
  try {
    sessionStorage.setItem('knoux-splash-seen', '1');
    sessionStorage.setItem('knoux-build-boot', '1');
  } catch {}
});
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3337' + path, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
await page.waitForTimeout(3000);
const info = await page.evaluate(() => {
  const vh = innerHeight, vw = innerWidth;
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    if (r.height < 1 || r.width < 1) continue;
    if (r.bottom > vh + 0.5 || r.right > vw + 0.5) {
      const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
      const chain = [];
      let p = el;
      for (let i = 0; i < 5 && p; i++, p = p.parentElement) {
        const pc = typeof p.className === 'string' ? p.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
        chain.push(p.tagName.toLowerCase() + (p.id ? '#' + p.id : '') + (pc ? '.' + pc : ''));
      }
      out.push({
        sel: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : ''),
        chain,
        text: (el.textContent || '').trim().slice(0, 60),
        top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height),
        overflowY: s.overflowY, position: s.position,
      });
    }
  }
  return { vh, vw, docH: document.documentElement.scrollHeight, bodyH: document.body.scrollHeight, items: out.slice(0, 40) };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();