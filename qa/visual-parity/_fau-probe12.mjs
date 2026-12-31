import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
for (const [w,h] of [[1672,941],[1440,900],[1366,768],[1280,800],[1181,800],[390,844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
  await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] [class*="heroBand"]', { timeout: 60000 }).catch(() => {});
  await page.waitForSelector('section[class*="universe"] [class*="mapTools"]', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const uni = document.querySelector('section[class*="universe"]');
    const rr = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
    const q = (s) => uni?.querySelector(s);
    const qa = (s) => [...(uni?.querySelectorAll(s) ?? [])];
    const tiny = [];
    const clipped = [];
    for (const el of uni.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (hasText) { const fs = parseFloat(cs.fontSize); if (fs < 11.5) tiny.push((el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 40) + ':' + fs + ':' + el.textContent.trim().slice(0, 14)); }
      if ((cs.overflowX !== 'visible' || cs.overflowY !== 'visible') && el.scrollWidth - el.clientWidth > 1 && !el.closest('[class*="evidenceProbe"]') && !(el.getAttribute('class') || '').includes('visuallyHidden')) clipped.push((el.tagName + '.' + (el.getAttribute('class') || '').replace(/free-ai-universe-module__\w+__/g, '')).slice(0, 46) + ':x' + (el.scrollWidth - el.clientWidth) + ':' + (el.textContent || '').trim().slice(0, 22));
    }
    const names = qa('ul[class*="directoryList"] > li > button [class*="directoryName"]').map((el) => ({ t: el.textContent, over: Math.ceil(el.scrollWidth - el.clientWidth), w: Math.round(el.getBoundingClientRect().width) })).filter((n) => n.over > 0);
    const ev = qa('[class*="evidenceSection"] > ul[class*="activityList"] > li').map((li) => { const s = li.querySelector('strong'); return { n: s.textContent, over: Math.ceil(s.scrollWidth - s.clientWidth), h: Math.round(li.getBoundingClientRect().height) }; });
    const hints = qa('[class*="heroBand"] [class*="statTile"] small, [class*="heroBand"] [class*="statTileAccent"] small').map((el) => ({ t: el.textContent, over: Math.ceil(el.scrollWidth - el.clientWidth) })).filter((x) => x.over > 0);
    const stack = q('[class*="stack"]');
    const scrolls = qa('*').filter((el) => { const cs = getComputedStyle(el); if (cs.overflowY === 'visible' || cs.overflowY === 'clip') return false; return el.scrollHeight - el.clientHeight > 2; }).map((el) => (el.getAttribute('class') || el.tagName).replace(/free-ai-universe-module__\w+__/g, '').slice(0, 26) + ':' + (el.scrollHeight - el.clientHeight));
    return {
      uni: rr(uni), stack: rr(stack), stackScroll: stack ? stack.scrollHeight - stack.clientHeight : 0, hb: rr(q('[class*="heroBand"]')), tile0: rr(q('[class*="heroBand"] [class*="statTile"]')), sr: rr(q('[class*="heroBand"] [class*="statRow"]')),
      dir: rr(q('[class*="directoryRail"]')), rows: qa('ul[class*="directoryList"] > li > button').length, row0: rr(q('ul[class*="directoryList"] > li > button')), list: rr(q('ul[class*="directoryList"]')), toggle: rr(q('button[class*="cinemaToggle"]')), evItems: ev.length, evCount: q('[class*="evidenceCount"]')?.textContent, ev: ev.map((e) => e.n + (e.over > 0 ? '!' + e.over : '') + ':' + e.h), names, hints, tiny: [...new Set(tiny)].slice(0, 8), clipped: [...new Set(clipped)].slice(0, 10), scrolls: [...new Set(scrolls)].slice(0, 6),
      map: rr(q('[class*="mapCard"]')), stage: rr(q('[class*="mapCard"] [class*="mapStage"]')), mapFoot: rr(q('[class*="mapFoot"]')), legend: (() => { const el = q('[class*="mapLegend"]'); if (!el) return null; const rg = document.createRange(); rg.selectNodeContents(el); return rr({ getBoundingClientRect: () => rg.getBoundingClientRect() }); })(),
      doc: { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth },
    };
  });
  console.log('=== ' + w + 'x' + h + ' ' + JSON.stringify(r));
  if (errs.length) console.log('ERRS ' + [...new Set(errs)].join(' | '));
  await page.screenshot({ path: `qa/visual-parity/_probe-${w}.png` });
  await ctx.close();
}
await browser.close();
