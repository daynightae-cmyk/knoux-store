import { chromium } from '@playwright/test';

const browser = await chromium.launch();
for (const [w, h] of [[390, 844], [320, 720], [768, 1024]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => { try { localStorage.setItem('knoux.build.preview.guide.v1', 'seen'); } catch {} });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:3400/build#workspace', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(4500);
  const out = await page.evaluate(() => {
    const scroller = [...document.querySelectorAll('body *')].find((el) => el.scrollHeight > el.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(el).overflowY));
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
    const rail = document.querySelector('[aria-label="Generation evidence lifecycle"]');
    const cards = rail ? [...rail.querySelectorAll('li')] : [];
    const last = cards.at(-1)?.getBoundingClientRect();
    const fixedTop = Math.min(...[...document.querySelectorAll('body *')]
      .filter((el) => { const s = getComputedStyle(el); return s.position === 'fixed' && el.getBoundingClientRect().top > innerHeight * 0.5; })
      .map((el) => Math.round(el.getBoundingClientRect().top)));
    const compact = document.querySelector('[aria-label="Compact workspace panel"]');
    const cb = compact?.getBoundingClientRect();
    return {
      scroller: scroller ? (scroller.id || String(scroller.className).slice(0, 30)) : null,
      lastCardBottom: last ? Math.round(last.bottom) : null,
      lastCardText: cards.at(-1)?.innerText.replace(/\s+/g, ' ').slice(0, 40),
      fixedChromeTop: Number.isFinite(fixedTop) ? fixedTop : null,
      covered: last && Number.isFinite(fixedTop) ? last.bottom > fixedTop : null,
      compactRow: cb ? { right: Math.round(cb.right), width: Math.round(cb.width), overflow: Math.round(cb.right) > innerWidth } : null,
      innerW: innerWidth,
    };
  });
  console.log(w + 'x' + h, JSON.stringify(out));
  await page.screenshot({ path: `D:\\Temp\\opencode\\ws-bottom-${w}.png` });
  await ctx.close();
}
await browser.close();
