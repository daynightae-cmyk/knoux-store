import { chromium, devices } from 'playwright';
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce', storageState: { cookies: [], origins: [] } });
const page = await ctx.newPage();
await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage disabled', 'SecurityError'); } }); });
page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 200)));
await page.goto('http://127.0.0.1:3311/web?system=corporate-site&splash=off#systems', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
const info = async (label) => {
  const r = await page.evaluate(() => ({
    lang: document.documentElement.lang, dir: document.documentElement.dir,
    selects: [...document.querySelectorAll('header select')].map((s) => { const b = s.getBoundingClientRect(); const cs = getComputedStyle(s); return { value: s.value, opts: [...s.options].map((o) => o.value + ':' + o.textContent.trim().slice(0, 14)), rect: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)], display: cs.display, vis: cs.visibility, parentDisplay: s.parentElement ? getComputedStyle(s.parentElement).display : null, parentClass: s.parentElement?.className || null }; }),
    headerHtml: document.querySelector('header')?.outerHTML.slice(0, 0),
  }));
  console.log(label, JSON.stringify(r));
};
await info('before');
await page.locator('header select').first().selectOption('en');
await page.waitForTimeout(500);
await info('after-select-en');
await ctx.close(); await browser.close();
