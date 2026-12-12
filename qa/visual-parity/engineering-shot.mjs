import { chromium } from 'playwright';

const sizes = process.argv[2] ? process.argv[2].split(',') : ['1920x1080'];
const out = process.argv[3] || 'K:/Knoux Projects/KNOuX Store/refwork/engineering-stage';
const label = process.argv[4] || 'shot';
const browser = await chromium.launch();
for (const size of sizes) {
  const [w, h] = size.split('x').map(Number);
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto('http://localhost:3000/build/engineering', { waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${out}/${label}-${w}x${h}.png`, animations: 'disabled' });
  const metrics = await page.evaluate(() => ({
    docW: document.documentElement.scrollWidth,
    docH: document.documentElement.scrollHeight,
    clientW: document.documentElement.clientWidth,
    title: document.title,
  }));
  console.log(size, JSON.stringify(metrics));
  await context.close();
}
await browser.close();