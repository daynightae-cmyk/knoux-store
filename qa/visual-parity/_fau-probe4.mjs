import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const sizes = [[1366,768],[1672,941],[1440,900],[390,844]];
for (const [w,h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 240)); });
  await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] nav[class*="tabs"] button', { timeout: 60000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] [class*="heroBand"]', { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2200);
  const r = await page.evaluate(() => {
    const uni = document.querySelector('section[class*="universe"]');
    const rr = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const q = (s) => uni?.querySelector(s);
    const qa = (s) => [...(uni?.querySelectorAll(s) ?? [])];
    const rows = qa('[class*="directoryRow"], [class*="directoryRowActive"]');
    const tiles = qa('[class*="heroBand"] [class*="statTile"]');
    const hs = q('[class*="heroBand"] [class*="hero"]');
    return {
      uni: rr(uni), topBar: rr(q('[class*="topBar"]')), tabs: rr(q('nav[class*="tabs"]')),
      stack: rr(q('[class*="stack"]')), heroBand: rr(q('[class*="heroBand"]')), hero: rr(hs),
      statRow: rr(q('[class*="heroBand"] [class*="statRow"]')), statTile0: rr(tiles[0]),
      dirRail: rr(q('[class*="directoryRail"]')), dirHead: rr(q('[class*="directoryHead"]')), search: rr(q('[class*="directoryRail"] [class*="searchField"]')),
      chips: rr(q('[class*="directoryChips"]')), chip0: rr(q('[class*="directoryChip"]')), list: rr(q('[class*="directoryList"]')),
      row0: rr(rows[0]), rowLast: rr(rows[rows.length-1]), rowsCount: rows.length,
      foot: rr(q('[class*="directoryFoot"]')), toggle: rr(q('button[class*="cinemaToggle"]')),
      detailRail: rr(q('[class*="detailRail"]')), regionDetail: rr(q('[class*="regionDetail"]')), evidenceSection: rr(q('[class*="evidenceSection"]')),
      evHead: rr(q('[class*="evidenceHead"]')), evList: rr(q('[class*="activityList"]')), evFoot: rr(q('[class*="evidenceFoot"]')),
      evItems: qa('[class*="evidenceSection"] > ul[class*="activityList"] > li').length,
      evCount: q('[class*="evidenceCount"]')?.textContent,
      mapCard: rr(q('[class*="mapCard"]')), mapHead: rr(q('[class*="mapCard"] [class*="cardHead"]')), mapStage: rr(q('[class*="mapStage"]')), mapFoot: rr(q('[class*="mapFoot"]')),
      regionChips: rr(q('[class*="regionChips"]')), legend: rr(q('[class*="mapLegend"]')), mapTools: rr(q('[class*="mapTools"]')),
      doc: { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight },
    };
  });
  console.log('=== ' + w + 'x' + h, JSON.stringify(r, null, 0));
  if (errs.length) console.log('ERRS', [...new Set(errs)].slice(0, 5).join(' | '));
  await page.screenshot({ path: `qa/visual-parity/_probe-${w}.png` });
  await ctx.close();
}
await browser.close();
