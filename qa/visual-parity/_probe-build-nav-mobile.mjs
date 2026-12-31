import { chromium, devices } from 'playwright';
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce', storageState: { cookies: [], origins: [{ origin: 'http://127.0.0.1:3311', localStorage: [{ name: 'knoux.sentinel.language', value: 'en' }, { name: 'knoux_seen', value: '1' }] }] } });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3311/build/hub', { waitUntil: 'domcontentloaded' });
const snap = async (label) => {
  const r = await page.evaluate(() => {
    const vis = (el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return { rect: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)], display: s.display, visibility: s.visibility, cls: (el.className || '').toString().slice(0, 40), aria: el.getAttribute('aria-label')?.slice(0, 30), controls: el.getAttribute('aria-controls'), expanded: el.getAttribute('aria-expanded') }; };
    return {
      innerWidth, innerHeight, docW: document.documentElement.clientWidth,
      navs: [...document.querySelectorAll('nav')].map(vis),
      toggles: [...document.querySelectorAll('.mobile-toggle, [aria-controls][aria-expanded]')].map(vis),
      mq1024: matchMedia('(max-width: 1024px)').matches,
      links: document.querySelectorAll('link[rel=stylesheet]').length, sheets: [...document.querySelectorAll('link[rel=stylesheet]')].filter(l => l.sheet).length,
    };
  });
  console.log(label, JSON.stringify(r));
};
await snap('immediate');
await page.waitForTimeout(2500);
await snap('after-2.5s');
await ctx.close(); await browser.close();
