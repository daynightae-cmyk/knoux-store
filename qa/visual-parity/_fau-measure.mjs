import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
for (const [w,h] of [[1672,941],[1366,768],[1440,900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"]', { timeout: 60000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] nav[class*="tabs"] button', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2000);
  const r = await page.evaluate(() => {
    const uni = document.querySelector('section[class*="universe"]');
    const rr = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const out = {};
    for (const sel of ['[class*="topBar"]','nav[class*="tabs"]','[class*="stack"]','[class*="heroBand"]','[class*="hero"]','[class*="statRow"]','[class*="statTile"]','[class*="overviewGrid"]','[class*="railColumn"]','[class*="mapCard"]','[class*="providerSection"]','[class*="sectionBar"]','[class*="providerCards"]','[class*="cardHead"]','[class*="_card_"]','[class*="runtimePanel"]','[class*="regionDetail"]']) {
      const el = uni?.querySelector(sel); if (el) out[sel] = rr(el);
    }
    return out;
  });
  console.log('=== ' + w + 'x' + h, JSON.stringify(r));
  if (w === 1366) { await page.screenshot({ path: 'qa/visual-parity/fau-before-1366.png' }); }
  await ctx.close();
}
await browser.close();
