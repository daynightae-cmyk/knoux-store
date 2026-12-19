/**
 * Diagnostic probe for the R3 Hub. Prints the exact node behind every overflow
 * so fixes target the real element instead of a guessed class.
 *   BASE_URL=... node qa/visual-parity/probe-r3.mjs 1672x941 390x844
 */
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4310';
const sizes = process.argv.slice(2).map((s) => s.split('x').map(Number));

const browser = await chromium.launch();
for (const [width, height] of sizes) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-primary-cta]', { state: 'visible', timeout: 30000 });
  await page.waitForTimeout(600);

  const report = await page.evaluate(() => {
    const out = [];
    const describe = (el) => {
      const cls = typeof el.className === 'string' ? el.className : '';
      return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls ? '.' + cls.split(/\s+/).join('.') : ''} "${(el.textContent || '').trim().slice(0, 40)}"`;
    };
    for (const el of document.querySelectorAll('*')) {
      const style = getComputedStyle(el);
      const clips = ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowY) || ['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX);
      if (!clips) continue;
      const dx = el.scrollWidth - el.clientWidth;
      const dy = el.scrollHeight - el.clientHeight;
      if (dx <= 1 && dy <= 1) continue;
      const r = el.getBoundingClientRect();
      out.push({ node: describe(el), dx, dy, box: `${Math.round(r.width)}x${Math.round(r.height)}`, ws: style.whiteSpace, ov: `${style.overflowX}/${style.overflowY}` });
    }
    const frame = { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight };
    const outside = [];
    for (const el of document.querySelectorAll('[data-region] *')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.left < -1 || r.top < -1 || r.right > frame.w + 1 || r.bottom > frame.h + 1) {
        outside.push({ node: describe(el), rect: `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}` });
      }
    }
    return { clips: out, outside: outside.slice(0, 12), frame };
  });

  console.log(`\n===== ${width}x${height} frame ${report.frame.w}x${report.frame.h}`);
  for (const c of report.clips) console.log('  CLIP', c.node, `| dx=${c.dx} dy=${c.dy} | ${c.box} | ws=${c.ws} ov=${c.ov}`);
  for (const o of report.outside) console.log('  OUT ', o.node, '|', o.rect);
  await page.close();
}
await browser.close();