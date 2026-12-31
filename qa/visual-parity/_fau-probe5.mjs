import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForSelector('section[class*="universe"] button[class*="cinemaToggle"]', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
const out = await page.evaluate(() => {
  const t = document.querySelector('button[class*="cinemaToggle"]');
  const cs = getComputedStyle(t);
  const root = getComputedStyle(document.documentElement);
  const sheets = [...document.styleSheets];
  const hits = [];
  for (const sheet of sheets) {
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    const walk = (list) => { for (const r of list) {
      if (r.cssRules) walk(r.cssRules);
      if (r.selectorText && r.selectorText.includes('cinemaToggle')) hits.push({ sel: r.selectorText.slice(0, 90), font: r.style.getPropertyValue('font'), fs: r.style.getPropertyValue('font-size'), pad: r.style.getPropertyValue('padding') });
    } };
    walk(rules);
  }
  return { cls: t.className, fontSize: cs.fontSize, fontFamily: cs.fontFamily.slice(0, 60), padding: cs.padding, height: cs.height, mono: root.getPropertyValue('--mono'), hits, sheets: sheets.length };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
