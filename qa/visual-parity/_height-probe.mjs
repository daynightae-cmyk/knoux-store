/* One-off: measure the preview height chain on /build/engineering. */
import { chromium } from 'playwright';
const base = process.env.KX_BASE || 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: process.env.KX_CHANNEL || undefined }).catch(async () => {
  for (const ch of ['msedge', 'chrome']) { const b = await chromium.launch({ channel: ch }).catch(() => null); if (b) return b; }
  return chromium.launch();
});
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
await ctx.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch { /* noop */ } });
const page = await ctx.newPage();
await page.goto(base + '/build/engineering', { waitUntil: 'load', timeout: 120000 });
await page.waitForTimeout(6000);
const rects = await page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return { sel, h: Math.round(r.height), w: Math.round(r.width), top: Math.round(r.top), display: s.display, gridRows: s.gridTemplateRows, alignSelf: s.alignSelf };
  };
  const sels = [
    '[class*="workspace"]', '[class*="viewBody"]', '[class*="preview "]', 'section[class*="preview"]',
    '[class*="previewSplit"]', '[class*="previewBody"]', '[class*="kflux-frame"]', '[class*="kflux-content"]', '[class*="noRuntime"]',
  ];
  return sels.map(pick).filter(Boolean);
});
console.log(JSON.stringify(rects, null, 1));
await browser.close();