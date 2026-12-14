import { chromium } from 'playwright';
import path from 'node:path';

const base = process.argv[2] || 'http://localhost:3000';
const out = process.argv[3] || 'K:/Knoux Projects/KNOuX Store/refwork/engineering-stage';
const width = Number(process.argv[4] || 1920);
const height = Number(process.argv[5] || 1080);

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
const page = await context.newPage();
await page.goto(base + '/build/engineering', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(1500);

const targets = {
  header: '.dev-shell__content',
  stepper: '[class*="__pipeline"]',
  grid: '[class*="__grid"]',
  timeline: '[class*="__timeline"]',
  preview: '[class*="__preview"]',
  console: '[class*="__console"]',
  intel: '[class*="__intelligence"]',
};

for (const [name, selector] of Object.entries(targets)) {
  const el = page.locator(selector).first();
  if (!(await el.count())) { console.log(name, 'missing'); continue; }
  await el.screenshot({ path: path.join(out, `crop-${name}.png`) });
  const box = await el.boundingBox();
  console.log(name, box ? `${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.width)}x${Math.round(box.height)}` : 'nobox');
}

// text clipping audit inside the workspace
const audit = await page.evaluate(() => {
  const root = document.querySelector('[class*="workspace"]');
  if (!root) return [];
  const bad = [];
  for (const el of root.querySelectorAll('*')) {
    const style = getComputedStyle(el);
    if (style.overflow === 'visible') continue;
    if (el.scrollHeight - el.clientHeight > 2 || el.scrollWidth - el.clientWidth > 2) {
      bad.push({
        tag: el.tagName,
        cls: String(el.className).split(' ')[0],
        dh: el.scrollHeight - el.clientHeight,
        dw: el.scrollWidth - el.clientWidth,
      });
    }
  }
  return bad.slice(0, 25);
});
console.log('SCROLLABLE:', JSON.stringify(audit));
await browser.close();