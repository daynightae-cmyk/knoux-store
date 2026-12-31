/* Height chain diagnostics at 390 for the engineering workspace. */
import { chromium } from 'playwright';
const base = process.env.KX_BASE || 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: process.env.KX_CHANNEL || undefined }).catch(async () => {
  for (const ch of ['msedge', 'chrome']) { const b = await chromium.launch({ channel: ch }).catch(() => null); if (b) return b; }
  return chromium.launch();
});
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
await context.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await context.newPage();
await page.goto(base + '/build/engineering', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => {
  const strip = document.querySelector('[class*="factStrip"]');
  return !!strip && !/UNREAD/.test(strip.innerText);
}, null, { timeout: 120000, polling: 1000 }).catch(() => null);
await page.waitForTimeout(2500);
const chain = await page.evaluate(() => {
  const ws = document.querySelector('[class*="engineering-workspace"][class*="workspace"], [class*="OlaD0q__workspace"]');
  const rows = [];
  let el = ws;
  for (let i = 0; el && i < 8; i++) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    rows.push({
      tag: el.tagName, cls: (el.className + '').slice(0, 50),
      h: Math.round(r.height), display: cs.display, height: cs.height,
      minHeight: cs.minHeight, overflow: cs.overflow, flex: cs.flex,
      scrollH: el.scrollHeight,
    });
    el = el.parentElement;
  }
  const mainBlock = document.querySelector('[class*="mainBlock"]');
  const csM = mainBlock ? getComputedStyle(mainBlock) : null;
  const pipeline = document.querySelector('[class*="pipeline"]');
  const csP = pipeline ? getComputedStyle(pipeline) : null;
  return {
    chain: rows,
    mainBlock: csM ? { height: csM.height, display: csM.display, gridRows: csM.gridTemplateRows } : null,
    pipeline: csP ? { display: csP.display, flexWrap: csP.flexWrap, height: csP.height, li: getComputedStyle(pipeline.querySelector('li')).flex } : null,
  };
});
console.log(JSON.stringify(chain, null, 1));
await browser.close();
