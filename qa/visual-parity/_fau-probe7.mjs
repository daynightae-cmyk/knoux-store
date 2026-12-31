import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForSelector('section[class*="universe"] [class*="heroBand"]', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2000);
const r = await page.evaluate(() => {
  const uni = document.querySelector('section[class*="universe"]');
  const q = (s) => uni?.querySelector(s);
  const targets = {
    stack: q('[class*="stack"]'),
    hb: q('[class*="heroBand"]'),
    hero: q('[class*="heroBand"] > [class*="hero"]'),
    sr: q('[class*="heroBand"] > [class*="statRow"]'),
    tile: q('[class*="heroBand"] > [class*="statRow"] > *'),
    dir: q('[class*="directoryRail"]'),
    dr: q('[class*="detailRail"]'),
    ev: q('[class*="evidenceSection"]'),
    rg: q('[class*="regionDetail"]'),
  };
  const rulesFor = {};
  for (const [name, el] of Object.entries(targets)) {
    if (!el) continue;
    const hits = [];
    for (const sheet of [...document.styleSheets]) {
      let rules; try { rules = sheet.cssRules; } catch { continue; }
      const walk = (list, cond) => { for (const r of list) {
        if (r.cssRules && !r.selectorText) { walk(r.cssRules, cond ? cond + ' && ' + r.conditionText : r.conditionText); continue; }
        if (!r.selectorText) continue;
        let m = false;
        try { m = el.matches(r.selectorText); } catch { m = false; }
        if (!m) continue;
        const st = [];
        for (const p of ['display','grid-template-rows','grid-template-columns','grid-template-areas','grid-auto-rows','align-content','align-items','align-self','justify-content','height','min-height','max-height','flex','flex-direction','overflow','position','gap','padding','margin']) {
          const v = r.style.getPropertyValue(p); if (v) st.push(p + ':' + v);
        }
        if (st.length) hits.push((cond ? '@[' + cond.split('&&').pop().trim().slice(0,60) + '] ' : '') + r.selectorText.split('__').pop().split(',').map(s=>s.trim().slice(0,70)).join(',') + ' { ' + st.join('; ') + ' }');
      } };
      walk(rules, '');
    }
    rulesFor[name] = hits;
  }
  return rulesFor;
});
for (const [k, v] of Object.entries(r)) { console.log('##### ' + k + ' (' + v.length + ')'); for (const line of v) console.log('  ' + line); }
await browser.close();
