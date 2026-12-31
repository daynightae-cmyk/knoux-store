/* Rect diagnostics at 390: find which regions physically overlap. */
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
await page.waitForTimeout(3000);
const rects = await page.evaluate(() => {
  const pick = (sel) => [...document.querySelectorAll(sel)].map((el) => {
    const r = el.getBoundingClientRect();
    return { cls: (el.className + '').slice(0, 60), y: Math.round(r.y), h: Math.round(r.height), bottom: Math.round(r.bottom) };
  });
  return {
    masthead: pick('[class*="masthead"]'),
    pipeline: pick('[class*="pipeline"]'),
    tabBar: pick('[class*="tabBar"]'),
    mainBlock: pick('[class*="mainBlock"]'),
    factStrip: pick('[class*="factStrip"]'),
    composer: pick('[class*="composer"]'),
    timeline: pick('[class*="timeline"]'),
    previewSplit: pick('[class*="previewSplit"]'),
  };
});
console.log(JSON.stringify(rects, null, 1));
await browser.close();
