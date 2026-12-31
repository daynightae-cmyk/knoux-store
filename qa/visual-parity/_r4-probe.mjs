/* Focused diagnostics for the confirmed R4 visual defects. */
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

/* 1. tiny text selectors on skills + proof-lab */
for (const route of ['/build/market/skills', '/build/proof-lab']) {
  const page = await open(route);
  const tiny = await page.evaluate(() => {
    const out = {};
    for (const el of document.querySelectorAll('.r3-main *')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
      if (!hasText) continue;
      const px = parseFloat(cs.fontSize);
      if (px < 11) {
        const cls = (el.className + '').toString().split(' ').map((c) => c.replace(/^.*?module__[^_]*__/, '')).slice(0, 2).join('.') || el.tagName;
        out[cls] = (out[cls] || 0) + 1;
      }
    }
    return out;
  });
  console.log('TINY', route, JSON.stringify(tiny));
  await page.close();
}

/* 2. free-ai-universe inner clipping */
{
  const page = await open('/build/free-ai-universe', 9000);
  const info = await page.evaluate(() => {
    const uni = document.querySelector('[class*="universe"]');
    if (!uni) return { missing: true };
    const r = uni.getBoundingClientRect();
    const main = document.querySelector('.r3-main').getBoundingClientRect();
    const clipped = [];
    for (const el of uni.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none') continue;
      const er = el.getBoundingClientRect();
      if (er.height === 0) continue;
      if (er.bottom > r.bottom + 1 || er.top < r.top - 1) {
        const cls = (el.className + '').toString().split(' ')[0].replace(/^.*?module__[^_]*__/, '');
        if (clipped.length < 25 && !clipped.some((c) => c.cls === cls)) clipped.push({ cls, tag: el.tagName, top: Math.round(er.top), bottom: Math.round(er.bottom), h: Math.round(er.height) });
      }
    }
    const small = [];
    for (const el of uni.querySelectorAll('small, [class*="statTile"] strong, [class*="statTile"] span')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none') continue;
      if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) {
        small.push({ text: el.textContent.trim().slice(0, 30), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight });
      }
    }
    return { uniTop: Math.round(r.top), uniBottom: Math.round(r.bottom), uniH: Math.round(r.height), mainH: Math.round(main.height), uniOverflow: uni.scrollHeight - uni.clientHeight, clipped, small: small.slice(0, 10) };
  });
  console.log('FAU', JSON.stringify(info, null, 1));
  await page.close();
}

/* 3. arena textarea styles */
{
  const page = await open('/build/ai/arena', 7000);
  const ta = await page.evaluate(() => {
    return [...document.querySelectorAll('.r3-main textarea')].map((el) => {
      const cs = getComputedStyle(el);
      return { cls: (el.className + '').toString().slice(0, 50), bg: cs.backgroundColor, color: cs.color, font: cs.fontFamily.slice(0, 40), border: cs.borderTopWidth };
    });
  });
  console.log('ARENA-TEXTAREA', JSON.stringify(ta));
  await page.close();
}

/* 4. hub structure */
{
  const page = await open('/build', 7000);
  const hub = await page.evaluate(() => {
    const main = document.querySelector('.r3-main');
    const warp = main?.querySelector('.r3-warp');
    const first = warp?.firstElementChild;
    const kids = [...(warp?.children ?? [])].map((el) => ({ tag: el.tagName, cls: (el.className + '').toString().slice(0, 60), h: Math.round(el.getBoundingClientRect().height), sh: el.scrollHeight })).slice(0, 6);
    return { mainH: Math.round(main.getBoundingClientRect().height), warpH: Math.round(warp.getBoundingClientRect().height), first: first ? (first.className + '').toString().slice(0, 80) : null, kids, overflowY: main.scrollHeight - main.clientHeight };
  });
  console.log('HUB', JSON.stringify(hub));
  await page.close();
}

/* 5. providers / platform: which real content sits outside main */
for (const route of ['/build/providers', '/build/platform', '/build/deployments']) {
  const page = await open(route, 6000);
  const out = await page.evaluate(() => {
    const main = document.querySelector('.r3-main').getBoundingClientRect();
    const bad = [];
    for (const el of document.querySelectorAll('.r3-main *')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 12) continue;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2);
      if (!hasText) continue;
      if (r.left < main.left - 1 || r.right > main.right + 1) bad.push({ text: el.textContent.trim().slice(0, 34), left: Math.round(r.left), right: Math.round(r.right), mainL: Math.round(main.left), mainR: Math.round(main.right) });
      if (bad.length > 6) break;
    }
    return bad;
  });
  console.log('OUTSIDE', route, JSON.stringify(out));
  await page.close();
}
await browser.close();
