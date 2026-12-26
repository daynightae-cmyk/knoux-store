import { chromium } from '@playwright/test';
const BASE = process.argv[2] ?? 'http://127.0.0.1:3342';
const b = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const t = async (label, fn) => { const s = Date.now(); const r = await fn(); console.log(label, Date.now() - s, 'ms'); return r; };
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await t('goto contact', () => page.goto(`${BASE}/contact?splash=off`, { waitUntil: 'domcontentloaded', timeout: 120000 }));
  await page.waitForTimeout(1200);
  await t('pw jpeg contact', () => page.screenshot({ path: 'reverify/splash/_probe/s1.jpg', type: 'jpeg', quality: 82 }));
  await t('pw png contact', () => page.screenshot({ path: 'reverify/splash/_probe/s2.png', type: 'png' }));
  const cdp = await ctx.newCDPSession(page);
  await t('cdp jpeg contact', async () => { const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); return r.data.length; });
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  await t('goto home', () => page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 120000 }));
  await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'home', undefined, { timeout: 180000, polling: 100 });
  await page.waitForTimeout(1000);
  await t('pw jpeg home (v3 loop)', () => page.screenshot({ path: 'reverify/splash/_probe/s3.jpg', type: 'jpeg', quality: 82 }));
  await t('pause v3', () => page.evaluate(() => window.__knouxIntro.pause()));
  await page.waitForTimeout(400);
  await t('pw jpeg home (v3 paused)', () => page.screenshot({ path: 'reverify/splash/_probe/s4.jpg', type: 'jpeg', quality: 82 }));
  await ctx.close();
}
await b.close();
