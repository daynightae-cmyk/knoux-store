import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1672, height: 941 } });
await page.goto('http://127.0.0.1:3400/build#workspace', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(5000);
console.log(JSON.stringify(await page.evaluate(() => {
  const ws = document.querySelector('[data-engineering-workspace]');
  const layout = ws?.querySelector(':scope > div[data-expanded]');
  const right = layout?.querySelector(':scope > div');
  const preview = layout?.querySelector(':scope > section');
  const rail = ws?.querySelector('[aria-label="Generation evidence lifecycle"]');
  const info = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return { y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width), bottom: Math.round(r.bottom), display: s.display, rows: s.gridTemplateRows, align: s.alignItems, minH: s.minHeight, height: s.height, flex: s.flex, pos: s.position, marg: s.margin, pad: s.padding, gap: s.gap, overflow: s.overflow }; };
  return { wsChildren: [...ws.children].map((c) => ({ tag: c.tagName, cls: String(c.className).slice(0, 60), ...info(c) })), layout: info(layout), preview: info(preview), right: info(right), rail: info(rail) };
}), null, 1));
await browser.close();
