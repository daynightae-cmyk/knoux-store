import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForSelector('section[class*="universe"] [class*="heroBand"]', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2200);
const r = await page.evaluate(() => {
  const uni = document.querySelector('section[class*="universe"]');
  const q = (s) => uni?.querySelector(s);
  const pick = (el, props) => { if (!el) return null; const cs = getComputedStyle(el); const o = {}; for (const p of props) o[p] = cs.getPropertyValue(p); const b = el.getBoundingClientRect(); o._rect = [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; return o; };
  const stack = q('[class*="stack"]');
  const hb = q('[class*="heroBand"]');
  const hero = hb?.querySelector('[class*="hero"]');
  const copy = q('[class*="heroCopy"]');
  const h1 = q('[class*="hero"] h1');
  const sub = q('[class*="heroSub"]');
  const eb = q('[class*="heroEyebrow"]');
  const sr = hb?.querySelector('[class*="statRow"]');
  const tile = sr?.querySelector('[class*="statTile"]');
  const dir = q('[class*="directoryRail"]');
  const cssp = ['display','grid-template-columns','grid-template-rows','grid-template-areas','grid-auto-rows','grid-auto-flow','align-content','align-items','height','min-height','overflow','padding'];
  const hits = [];
  for (const sheet of [...document.styleSheets]) {
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    const walk = (list) => { for (const r of list) {
      if (r.cssRules && !r.selectorText) walk(r.cssRules);
      if (r.selectorText && /data-view=.overview.\]\s*>\s*\.stack|heroBand|directoryRail/.test(r.selectorText) && r.style && (r.style.gridTemplateRows || r.style.gridAutoRows || r.style.gridTemplateAreas || r.style.gridTemplateColumns || r.style.height)) {
        hits.push({ sel: r.selectorText.slice(0, 140), rows: r.style.gridTemplateRows, auto: r.style.gridAutoRows, areas: r.style.gridTemplateAreas?.slice(0, 90), cols: r.style.gridTemplateColumns, parent: r.parentRule?.conditionText ?? r.parentStyleSheet?.media?.mediaText ?? '' });
      }
    } };
    walk(rules);
  }
  return { stack: pick(stack, cssp), hb: pick(hb, cssp), hero: pick(hero, ['display','padding','height','min-height','align-items','overflow']), copy: pick(copy, ['display','grid-template-areas','grid-template-rows','height']), h1: pick(h1, ['font-size','line-height','white-space','display','height','margin']), sub: pick(sub, ['font-size','white-space','height','display']), eb: pick(eb, ['font-size','white-space','height']), sr: pick(sr, cssp), tile: pick(tile, cssp.concat(['font-size'])), dir: pick(dir, cssp), hits };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
