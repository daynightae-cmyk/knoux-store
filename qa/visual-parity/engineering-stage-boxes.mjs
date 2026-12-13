import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 320, height: 720 } });
const page = await context.newPage();
await page.goto('http://localhost:3000/build/engineering', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(2000);
const result = await page.evaluate(() => {
  const map = {
    stage: '[data-stage="engineering"]',
    hud: '.knoux-stage__hud',
    masthead: '[class*="__masthead"]',
    pipeline: '[class*="__pipeline"]',
    grid: '[class*="__grid"]',
    timeline: '[class*="__timeline"]',
  };
  const out = {};
  for (const [key, selector] of Object.entries(map)) {
    const el = document.querySelector(selector);
    if (!el) { out[key] = null; continue; }
    const box = el.getBoundingClientRect();
    out[key] = { w: Math.round(box.width), sw: el.scrollWidth, cw: el.clientWidth, h: Math.round(box.height), sh: el.scrollHeight };
    if (key === 'grid') out.gridCols = getComputedStyle(el).gridTemplateColumns;
    if (key === 'masthead') out.mastheadDisplay = getComputedStyle(el).display;
  }
  // widest offender inside the stage
  const stage = document.querySelector('[data-stage="engineering"]');
  const offenders = [];
  for (const el of stage.querySelectorAll('*')) {
    const box = el.getBoundingClientRect();
    if (box.right > 311 && box.width > 40) {
      offenders.push({ cls: (String(el.className).split(' ')[0].split('__').pop()) || el.tagName, right: Math.round(box.right), w: Math.round(box.width) });
    }
  }
  out.offenders = offenders.slice(0, 12);
  return out;
});
console.log(JSON.stringify(result, null, 1));
await browser.close();