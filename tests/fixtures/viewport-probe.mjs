import { chromium } from '@playwright/test';
const browser = await chromium.launch();
for (const [w, h] of [[1672, 941], [1440, 900], [1280, 800], [1920, 1080]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.addInitScript(() => { try { localStorage.setItem('knoux.build.preview.guide.v1', 'seen'); } catch {} });
  await page.goto('http://127.0.0.1:3400/build#workspace', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(4500);
  console.log(w + 'x' + h, JSON.stringify(await page.evaluate(() => {
    const ws = document.querySelector('[data-engineering-workspace]');
    const rail = document.querySelector('[aria-label="Generation evidence lifecycle"]');
    const main = document.querySelector('#main-content');
    const doc = document.scrollingElement;
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { y: Math.round(b.y), bottom: Math.round(b.bottom), h: Math.round(b.height) }; };
    return { ws: r(ws), rail: r(rail), main: r(main), mainScroll: main ? [main.scrollHeight, main.clientHeight] : null, doc: [doc.scrollHeight, doc.clientHeight], railCards: rail ? [...rail.querySelectorAll('li')].length : 0 };
  })));
  await page.close();
}
await browser.close();
