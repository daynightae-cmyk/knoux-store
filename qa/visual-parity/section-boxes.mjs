import { chromium } from 'playwright';

// Report each section's rendered box as a percentage of the content canvas, so
// the composition can be compared band-for-band with the reference instead of
// inferring it from pixels.

const base = process.argv[2] || 'http://localhost:3400';
const route = process.argv[3] || '/build/market';
const sels = (process.argv[4] || '').split(',').filter(Boolean);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForLoadState('load', { timeout: 60000 }).catch(() => {});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2000);

const out = await page.evaluate((list) => {
  const q = (s) => document.querySelector(s);
  const rail = q('#dev-sidebar');
  const top = q('.dev-shell__top');
  const foot = q('footer.dev-status-rail');
  const mast = q('[class*="masthead"]');
  const shellTop = (top ? top.getBoundingClientRect().height : 0) + (mast ? mast.getBoundingClientRect().height : 0);
  const shellBottom = foot ? foot.getBoundingClientRect().height : 0;
  const canvasH = window.innerHeight - shellTop - shellBottom;
  const rows = [];
  for (const s of list) {
    const el = q(s);
    if (!el) { rows.push({ sel: s, missing: true }); continue; }
    const r = el.getBoundingClientRect();
    rows.push({
      sel: s,
      top: +(((r.top - shellTop) / canvasH) * 100).toFixed(1),
      bottom: +(((r.bottom - shellTop) / canvasH) * 100).toFixed(1),
      h: r.height,
    });
  }
  return { canvasH, canvasW: window.innerWidth - (rail ? rail.getBoundingClientRect().width : 0), rows };
}, sels);

console.log(`canvas ${out.canvasW}x${out.canvasH}`);
for (const r of out.rows) {
  if (r.missing) { console.log(`  ${r.sel.padEnd(34)} MISSING`); continue; }
  console.log(`  ${r.sel.padEnd(34)} ${String(r.top).padStart(5)}% .. ${String(r.bottom).padStart(5)}%   ${r.h}px`);
}
await browser.close();