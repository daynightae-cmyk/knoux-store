import { chromium, devices } from 'playwright';
const browser = await chromium.launch();
for (const waitMs of [0, 1500, 3000]) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce', storageState: { cookies: [], origins: [{ origin: 'http://127.0.0.1:3311', localStorage: [{ name: 'knoux.sentinel.language', value: 'en' }, { name: 'knoux_seen', value: '1' }] }] } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage disabled', 'SecurityError'); } }); });
  await page.goto('http://127.0.0.1:3311/web?system=corporate-site&splash=off#systems', { waitUntil: 'domcontentloaded' });
  if (waitMs) await page.waitForTimeout(waitMs);
  const before = await page.evaluate(() => ({ lang: document.documentElement.lang, sel: document.querySelector('header select')?.value }));
  await page.locator('header select').selectOption('en');
  await page.waitForTimeout(700);
  const after = await page.evaluate(() => ({ lang: document.documentElement.lang, sel: document.querySelector('header select')?.value }));
  console.log('wait', waitMs, 'before', JSON.stringify(before), 'after', JSON.stringify(after));
  await ctx.close();
}
await browser.close();
