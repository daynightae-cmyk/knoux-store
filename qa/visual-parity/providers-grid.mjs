import { chromium } from '@playwright/test';

const viewport = { width: Number(process.argv[2] ?? 390), height: Number(process.argv[3] ?? 844) };
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport })).newPage();
await page.goto('http://localhost:3000/build/providers', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(2500);
const report = await page.evaluate(() => {
  const cs = (element) => {
    if (!element) return null;
    const style = getComputedStyle(element);
    return {
      display: style.display,
      rows: style.gridTemplateRows,
      autoRows: style.gridAutoRows,
      alignContent: style.alignContent,
      alignSelf: style.alignSelf,
      height: style.height,
      minHeight: style.minHeight,
      overflowY: style.overflowY,
      boxH: Math.round(element.getBoundingClientRect().height),
      scrollH: element.scrollHeight,
    };
  };
  return {
    stage: cs(document.querySelector('[data-hero]')),
    arena: cs(document.querySelector('[class$="__arena"]')),
    router: cs(document.querySelector('[aria-label="KNOUX model router"]')),
    header: cs(document.querySelector('[class$="__header"]')),
    statusStrip: cs(document.querySelector('[class$="__statusStrip"]')),
  };
});
console.log(JSON.stringify(report, null, 2));
await browser.close();
