import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForSelector('section[class*="universe"] [class*="statRow"]', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
const r = await page.evaluate(() => {
  const uni = document.querySelector('section[class*="universe"]');
  const cs = getComputedStyle(uni);
  const rr = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  const kids = [...uni.children].map(el => ({ cls: (el.getAttribute('class')||'').replace(/free-ai-universe-module__\w+__/g,'').slice(0,60), tag: el.tagName, rect: rr(el), pos: getComputedStyle(el).position, display: getComputedStyle(el).display }));
  const stack = uni.querySelector('[class*="stack"]');
  const rowStyle = stack ? getComputedStyle(stack) : null;
  const tap = (sel) => { const el = uni.querySelector(sel); if (!el) return null; const c = getComputedStyle(el); return { rect: rr(el), mt: c.marginTop, mb: c.marginBottom, pt: c.paddingTop, pb: c.paddingBottom, h: c.height, gap: c.gap, display: c.display, gridRows: c.gridTemplateRows, gridCols: c.gridTemplateColumns, overflow: c.overflow }; };
  return {
    uni: { rect: rr(uni), pad: cs.padding, gap: cs.gap, display: cs.display, height: cs.height, radius: cs.borderRadius },
    kids,
    stack: rowStyle ? { rect: rr(stack), gap: rowStyle.gap, gridRows: rowStyle.gridTemplateRows, gridCols: rowStyle.gridTemplateColumns, overflow: rowStyle.overflow, display: rowStyle.display } : null,
    topBar: tap('[class*="topBar"]'),
    tabs: tap('nav[class*="tabs"]'),
    heroBand: tap('[class*="heroBand"]'),
    hero: tap('[class*="heroBand"] [class*="hero"]'),
    statRow: tap('[class*="statRow"]'),
    statTile: tap('[class*="statTile"]'),
    overviewGrid: tap('[class*="overviewGrid"]'),
    mapCard: tap('[class*="mapCard"]'),
    mapStage: tap('[class*="mapStage"]'),
    railCols: [...uni.querySelectorAll('[class*="railColumn"]')].map(rr),
  };
});
console.log(JSON.stringify(r, null, 1));
await ctx.close();
await browser.close();
