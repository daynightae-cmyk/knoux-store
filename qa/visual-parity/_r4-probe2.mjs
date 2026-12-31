/* After-fix probe for R4: free-ai-universe fit, arena field, legacy scroll. */
import { chromium } from 'playwright';
const base = process.env.KX_BASE || 'http://127.0.0.1:3342';
const browser = await chromium.launch({ channel: process.env.KX_CHANNEL || undefined }).catch(async () => {
  for (const ch of ['msedge', 'chrome']) { const b = await chromium.launch({ channel: ch }).catch(() => null); if (b) return b; }
  return chromium.launch();
});
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('knoux-build-boot', '1'); localStorage.setItem('knoux_seen', '1'); } catch {} });

async function open(route, wait = 5000) {
  const page = await ctx.newPage();
  await page.goto(base + route, { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForTimeout(wait);
  await page.evaluate(() => { document.querySelector('.kx-host')?.remove(); });
  return page;
}
const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width), sh: el.scrollHeight, ch: el.clientHeight, sw: el.scrollWidth, cw: el.clientWidth }; };

/* 1. free-ai-universe overview */
{
  const page = await open('/build/free-ai-universe', 9000);
  const out = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width), sh: el.scrollHeight, ch: el.clientHeight, sw: el.scrollWidth, cw: el.clientWidth }; };
    const cls = (el) => el ? (el.className + '').toString().split(' ').slice(-1)[0].replace(/^.*__/, '') : null;
    const warp = q('.r3-warp'); const main = q('.r3-main');
    const uni = q('section[class*="universe"]');
    const stack = uni?.querySelector(':scope > [class*="stack"]');
    const heroBand = uni?.querySelector('[class*="heroBand"]');
    const statRow = uni?.querySelector('[class*="statRow"]');
    const tiles = [...(uni?.querySelectorAll('[class*="statTile"]') ?? [])].map((el) => ({ c: cls(el), ...box(el), small: [...el.querySelectorAll('small')].map((s) => ({ t: s.textContent.slice(0, 22), sw: s.scrollWidth, cw: s.clientWidth, fs: getComputedStyle(s).fontSize })), span: [...el.querySelectorAll('span')].map((s) => ({ t: s.textContent.slice(0, 18), sw: s.scrollWidth, cw: s.clientWidth })) }));
    const yrs = [...(uni?.querySelectorAll('*') ?? [])].filter((el) => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return false; return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1) && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2); }).slice(0, 14).map((el) => ({ c: cls(el), tag: el.tagName, t: el.textContent.trim().slice(0, 26), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight }));
    const frame = warp?.getBoundingClientRect();
    const outside = [...(uni?.querySelectorAll('*') ?? [])].filter((el) => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.position === 'fixed' || cs.position === 'absolute') return false; const r = el.getBoundingClientRect(); if (r.height < 8 || r.width < 8) return false; if (!el.textContent.trim()) return false; return frame ? (r.bottom > frame.bottom + 2 || r.right > frame.right + 2) : false; }).slice(0, 12).map((el) => ({ c: cls(el), tag: el.tagName, t: el.textContent.trim().slice(0, 26), bottom: Math.round(el.getBoundingClientRect().bottom) }));
    return { main: box(main), warp: box(warp), uni: box(uni), stack: box(stack), heroBand: box(heroBand), statRow: box(statRow), tiles: tiles.slice(0, 8), years: yrs, outside, frameBottom: frame && Math.round(frame.bottom) };
  });
  console.log('FAU', JSON.stringify(out, null, 1));
  await page.screenshot({ path: 'qa/visual-parity/_r4-probe2-fau.png' });
  await page.close();
}

/* 2. arena textarea */
{
  const page = await open('/build/ai/arena', 7000);
  const ta = await page.evaluate(() => [...document.querySelectorAll('.r3-main textarea')].map((el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return { cls: (el.className + '').toString().slice(0, 60), bg: cs.backgroundColor, color: cs.color, border: cs.borderTopColor, w: Math.round(r.width), h: Math.round(r.height) }; }));
  console.log('ARENA', JSON.stringify(ta));
  await page.close();
}

/* 3. legacy scroll container */
for (const route of ['/build/pipeline', '/build/deployments', '/build/market/catalog', '/build', '/build/engineering']) {
  const page = await open(route, 6000);
  const out = await page.evaluate(() => {
    const warp = document.querySelector('.r3-warp'); const main = document.querySelector('.r3-main');
    const first = warp?.firstElementChild && warp.firstElementChild.nextElementSibling;
    const wr = warp.getBoundingClientRect(); const fr = warp.firstElementChild && warp.children[1] ? warp.children[1].getBoundingClientRect() : null;
    return {
      scroll: warp?.getAttribute('data-scroll'), mainH: Math.round(main.getBoundingClientRect().height), warpH: Math.round(wr.height), warpSH: warp.scrollHeight, warpCH: warp.clientHeight,
      ovY: getComputedStyle(warp).overflowY, pageFirst: first ? (first.className + '').toString().slice(0, 70) : null,
      mainOverflowY: main.scrollHeight - main.clientHeight,
    };
  });
  console.log('SCROLL', route, JSON.stringify(out));
  await page.close();
}
await browser.close();
