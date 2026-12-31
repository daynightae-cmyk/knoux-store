import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForSelector('section[class*="universe"] [class*="heroBand"]', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(1800);
const r = await page.evaluate(() => {
  const uni = document.querySelector('section[class*="universe"]');
  const hb = uni.querySelector('[class*="heroBand"]');
  const hero = hb.querySelector(':scope > [class*="hero"]');
  const copy = hero.querySelector('[class*="heroCopy"]');
  const eb = hero.querySelector('[class*="heroEyebrow"]');
  const h1 = hero.querySelector('h1');
  const sub = hero.querySelector('[class*="heroSub"]');
  const parse = (el) => { const cs = getComputedStyle(el); return { tag: el.tagName, cls: String(el.className).replace(/free-ai-universe-module__\w+__/g,''), position: cs.position, display: cs.display, float: cs.float, clear: cs.clear, contain: cs.contain, contentVisibility: cs.contentVisibility, zoom: cs.zoom, scale: cs.scale, translate: cs.translate, transform: cs.transform, fontFamily: cs.fontFamily.slice(0,40), fontSize: cs.fontSize, lineHeight: cs.lineHeight, height: cs.height, minHeight: cs.minHeight, maxHeight: cs.maxHeight, whiteSpace: cs.whiteSpace, gridRow: cs.gridRow, gridArea: cs.gridArea, flex: cs.flex, alignSelf: cs.alignSelf, overflow: cs.overflow, writingMode: cs.writingMode }; };
  // full rules for copy & eb & h1
  const full = {};
  for (const [n, el] of Object.entries({ copy, eb, h1, sub })) {
    const hits = [];
    for (const sheet of [...document.styleSheets]) {
      let rules; try { rules = sheet.cssRules; } catch { continue; }
      const walk = (list, cond) => { for (const r of list) {
        if (r.cssRules && !r.selectorText) { walk(r.cssRules, cond ? cond + ' && ' + r.conditionText : r.conditionText); continue; }
        if (!r.selectorText) continue;
        let m = false; try { m = el.matches(r.selectorText); } catch {}
        if (!m) continue;
        hits.push((cond ? '@[' + cond.split('&&').pop().trim().slice(0,50) + '] ' : '') + r.selectorText.split('__').pop().split(',').map(s=>s.trim().slice(0,60)).join(',') + ' { ' + r.style.cssText.slice(0, 260) + ' }');
      } };
      walk(rules, '');
    }
    full[n] = hits;
  }
  return { chain: [parse(hb), parse(hero), parse(copy), parse(eb), parse(h1), parse(sub)], full };
});
console.log(JSON.stringify(r.chain, null, 0).replace(/\},\{/g, '},\n{'));
for (const [k, v] of Object.entries(r.full)) { console.log('##### ' + k); for (const l of v) console.log('  ' + l.replace(/free-ai-universe-module__\w+__/g, '')); }
await browser.close();
