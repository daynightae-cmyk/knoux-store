import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const page = await context.newPage();
await page.goto('http://localhost:3000/build/engineering', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(1800);
const result = await page.evaluate(() => {
  const q = (s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const b = e.getBoundingClientRect();
    const cs = getComputedStyle(e);
    return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), sh: e.scrollHeight, ch: e.clientHeight, ov: cs.overflow, box: cs.boxSizing, pad: cs.padding };
  };
  return {
    previewBody: q('[class*="__previewBody"]'),
    noRuntime: q('[class*="__noRuntime"]'),
    sigil: q('[class*="__sigil"]'),
    preview: q('[class*="__preview"]'),
    consolePanel: q('[class*="__console"]'),
    intel: q('[class*="__intelligence"]'),
  };
});
console.log(JSON.stringify(result, null, 1));
console.log('BODY', (await page.evaluate(() => document.body.className)) , (await page.evaluate(() => document.body.innerText.length)));
console.log('SAMPLE', await page.evaluate(() => [...document.querySelectorAll('[class]')].slice(0, 12).map((e) => e.className)));
await browser.close();