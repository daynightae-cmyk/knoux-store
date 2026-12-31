import { chromium } from 'playwright';
const base = 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(base + '/build/free-ai-universe', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
await page.waitForTimeout(9000);
await page.evaluate(() => { document.querySelector('.kx-host')?.remove(); });
const out = await page.evaluate(() => {
  const Q = (s, r = document) => r.querySelector(s);
  const ALL = (s, r = document) => [...r.querySelectorAll(s)];
  const name = (el) => el ? (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).map((c) => c.replace(/^.*__/, '')).join('.') : null;
  const info = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return { n: name(el), tag: el.tagName, top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), sh: el.scrollHeight, ch: el.clientHeight, sw: el.scrollWidth, cw: el.clientWidth, pos: cs.position, ovY: cs.overflowY, ovX: cs.overflowX, heightCss: cs.height, contain: cs.contain, display: cs.display, gridRows: cs.gridTemplateRows };
  };
  const main = Q('.r3-main'); const warp = Q('.r3-warp');
  const uni = Q('section[class*="universe"]');
  const stack = uni ? Q(':scope > [class*="stack"]', uni) : null;
  const kids = uni ? [...uni.children].map(info) : [];
  const stackKids = stack ? [...stack.children].map(info) : [];
  const overview = Q('[class*="overviewGrid"]');
  const gridKids = overview ? [...overview.children].map(info) : [];
  const warpR = warp.getBoundingClientRect();
  return {
    main: info(main), warp: info(warp), uni: info(uni), stack: info(stack),
    kids, stackKids, gridKids,
    warpScrollable: warp.scrollHeight - warp.clientHeight,
    uniClipped: uni ? [...uni.querySelectorAll('*')].filter((el) => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') return false; const r = el.getBoundingClientRect(); if (r.width < 20 || r.height < 10) return false; return r.bottom > warpR.bottom + 2 || r.right > warpR.right + 2; }).slice(0, 10).map((el) => ({ n: name(el), tag: el.tagName, t: el.textContent.trim().slice(0, 24), bottom: Math.round(el.getBoundingClientRect().bottom) })) : [],
  };
});
console.log(JSON.stringify(out, null, 1));
await page.screenshot({ path: 'qa/visual-parity/_fau-probe3.png' });
await browser.close();
