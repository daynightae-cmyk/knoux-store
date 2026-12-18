import { chromium } from '@playwright/test';

const browser = await chromium.launch();
for (const [w, h] of [[390, 844], [320, 720], [768, 1024]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => { try { localStorage.setItem('knoux.build.preview.guide.v1', 'seen'); } catch {} });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:3400/build#workspace', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(5000);
  const out = await page.evaluate(() => {
    const fixed = [...document.querySelectorAll('body *')]
      .filter((el) => { const s = getComputedStyle(el); return (s.position === 'fixed' || s.position === 'sticky') && el.getBoundingClientRect().height > 8 && el.getBoundingClientRect().bottom > innerHeight - 140 && el.getBoundingClientRect().top > innerHeight * 0.5; })
      .map((el) => ({ tag: el.tagName, cls: String(el.className).slice(0, 46), top: Math.round(el.getBoundingClientRect().top), h: Math.round(el.getBoundingClientRect().height) }));
    const ws = document.querySelector('[data-engineering-workspace]');
    const r = ws.getBoundingClientRect();
    const cs = getComputedStyle(ws);
    return {
      fixedBars: fixed,
      wsBottom: Math.round(r.bottom),
      wsPaddingBottom: cs.paddingBottom,
      docScroll: document.scrollingElement.scrollHeight,
      overflowX: document.scrollingElement.scrollWidth > innerWidth + 1,
      lastChildBottom: (() => { const c = ws.lastElementChild?.getBoundingClientRect(); return c ? Math.round(c.bottom) : null; })(),
    };
  });
  console.log(w + 'x' + h, JSON.stringify(out));
  await ctx.close();
}
await browser.close();
