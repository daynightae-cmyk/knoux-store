import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const outDir = process.argv[2] || 'qa/visual-parity/fau-v2-before';
const routes = process.argv.slice(3);
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
await ctx.addInitScript(() => {
  try {
    sessionStorage.setItem('knoux-site-splash', 'seen');
    sessionStorage.setItem('knoux-build-boot', '1');
  } catch {}
});

for (const route of routes) {
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e).slice(0, 200)));
  await page.goto('http://127.0.0.1:3337/' + route.replace(/^\/+/, ''), { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(12000);
  const name = route.replace(/^\/?build\/?/, '').replace(/\//g, '_') || 'hub';
  await page.screenshot({ path: `${outDir}/${name}-1672x941.png` });
  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const main = document.querySelector('.r3-main') || document.querySelector('main');
    const universe = document.querySelector('[class*="universe"]');
    return {
      doc: { sh: doc.scrollHeight, ih: innerHeight, sw: doc.scrollWidth, iw: innerWidth },
      main: main ? { ch: main.clientHeight, sh: main.scrollHeight, cw: main.clientWidth, sw: main.scrollWidth } : null,
      universe: universe ? { ch: universe.clientHeight, sh: universe.scrollHeight, cw: universe.clientWidth, sw: universe.scrollWidth } : null,
    };
  });
  console.log(name, JSON.stringify(metrics), 'errors:', errors.length ? JSON.stringify(errors.slice(0, 5)) : 'none');
  await page.close();
}
await browser.close();
