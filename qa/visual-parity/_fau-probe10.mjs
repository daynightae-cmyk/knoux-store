import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const sizes = [[1672,941],[1440,900],[1366,768],[1181,800],[1024,768],[768,1024],[390,844]];
for (const [w,h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] [class*="heroBand"]', { timeout: 60000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] [class*="mapTools"]', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => {
    const uni = document.querySelector('section[class*="universe"]');
    const rr = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const q = (s) => uni?.querySelector(s);
    const qa = (s) => [...(uni?.querySelectorAll(s) ?? [])];
    const rows = qa('[class*="directoryRow"]:not([class*="directoryRowActive"])') ;
    const rowsAll = qa('ul[class*="directoryList"] > li > button');
    const tiles = qa('[class*="heroBand"] [class*="statTile"]');
    const evItems = qa('[class*="evidenceSection"] > ul[class*="activityList"] > li');
    const tiny = [];
    for (const el of uni.querySelectorAll('*')) {
      if (!el.childNodes.length) continue;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (!hasText) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const fs = parseFloat(cs.fontSize);
      if (fs < 11.5) tiny.push((el.className || el.tagName).toString().replace(/free-ai-universe-module__\w+__/g, '').slice(0, 30) + ':' + fs);
      const rect = el.getBoundingClientRect();
      if (rect.width === 0) continue;
    }
    const scrolls = qa('*').filter((el) => { const cs = getComputedStyle(el); if (cs.overflowY === 'visible' || cs.overflowY === 'clip') return false; return el.scrollHeight - el.clientHeight > 2; }).map((el) => (el.className || el.tagName).toString().replace(/free-ai-universe-module__\w+__/g, '').slice(0, 28) + ':' + (el.scrollHeight - el.clientHeight));
    const clipped = qa('*').filter((el) => { const cs = getComputedStyle(el); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') return false; return el.scrollWidth - el.clientWidth > 2; }).map((el) => (el.className || el.tagName).toString().replace(/free-ai-universe-module__\w+__/g, '').slice(0, 28) + ':x' + (el.scrollWidth - el.clientWidth));
    const fixed = [...document.querySelectorAll('body > div *, body > *')].filter((el) => { const cs = getComputedStyle(el); return (cs.position === 'fixed' || cs.position === 'absolute') && cs.visibility !== 'hidden' && cs.display !== 'none'; }).map((el) => { const b = el.getBoundingClientRect(); return { c: (el.className || el.tagName).toString().slice(0, 50), r: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)] }; }).filter((o) => o.r[2] > 0 && o.r[0] < 200 && o.r[1] > innerHeight - 400 && o.r[3] < 400);
    return {
      uni: rr(uni), stack: rr(q('[class*="stack"]')), hb: rr(q('[class*="heroBand"]')), hero: rr(q('[class*="heroBand"] > [class*="hero"]')),
      eb: rr(q('[class*="heroEyebrow"]')), sr: rr(q('[class*="heroBand"] [class*="statRow"]')), tile0: rr(tiles[0]),
      dir: rr(q('[class*="directoryRail"]')), list: rr(q('ul[class*="directoryList"]')), rows: rowsAll.length, row0: rr(rowsAll[0]), rowLast: rr(rowsAll[rowsAll.length-1]), listScroll: (q('ul[class*="directoryList"]')?.scrollHeight ?? 0) - (q('ul[class*="directoryList"]')?.clientHeight ?? 0),
      foot: rr(q('[class*="directoryFoot"]')), runtime: rr(q('[class*="railRuntime"]')), toggle: rr(q('button[class*="cinemaToggle"]')),
      dr: rr(q('[class*="detailRail"]')), rg: rr(q('[class*="regionDetail"]')), ev: rr(q('[class*="evidenceSection"]')), evList: rr(q('[class*="evidenceSection"] > ul[class*="activityList"]')), evItems: evItems.length, evCount: q('[class*="evidenceCount"]')?.textContent, evFoot: rr(q('[class*="evidenceFoot"]')),
      map: rr(q('[class*="mapCard"]')), mapHead: rr(q('[class*="mapCard"] [class*="cardHead"]')), stage: rr(q('[class*="mapCard"] [class*="mapStage"]')), tools: rr(q('[class*="mapTools"]')), mapFoot: rr(q('[class*="mapFoot"]')), chips: rr(q('[class*="regionChips"]')), legend: rr(q('[class*="mapLegend"]')), legendRange: (() => { const el = q('[class*="mapLegend"]'); if (!el) return null; const rg = document.createRange(); rg.selectNodeContents(el); const b = rg.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; })(),
      dirCount: q('[class*="directoryCount"]')?.textContent, meta: q('[class*="mapMeta"]')?.textContent,
      tiny: [...new Set(tiny)].slice(0, 12), scrolls: [...new Set(scrolls)].slice(0, 12), clipped: [...new Set(clipped)].slice(0, 12), fixed: fixed.slice(0, 4),
      doc: { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight },
    };
  });
  console.log('=== ' + w + 'x' + h + ' ' + JSON.stringify(r));
  if (errs.length) console.log('ERRS ' + [...new Set(errs)].slice(0, 3).join(' | '));
  await page.screenshot({ path: `qa/visual-parity/_probe-${w}.png` });
  await ctx.close();
}
await browser.close();
