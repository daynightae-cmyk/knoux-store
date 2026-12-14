import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 320, height: 720 } });
const page = await context.newPage();
await page.goto('http://localhost:3000/build/engineering', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(2000);
const result = await page.evaluate(() => {
  const panel = document.querySelector('[class*="__preview"]');
  const panelBox = panel?.getBoundingClientRect();
  const tabs = panel?.querySelector('[class*="panelTabs"]');
  const tabsBox = tabs?.getBoundingClientRect();
  const ws = document.querySelector('[class*="__workspace"]');
  const wsBox = ws?.getBoundingClientRect();
  const innerGrid = ws?.querySelector('[class*="__grid"]');
  const gridBox = innerGrid?.getBoundingClientRect();
  return {
    workspace: wsBox && { w: Math.round(wsBox.width), display: getComputedStyle(ws).display, cols: getComputedStyle(ws).gridTemplateColumns },
    grid: gridBox && { w: Math.round(gridBox.width), cols: getComputedStyle(innerGrid).gridTemplateColumns },
    preview: panelBox && { w: Math.round(panelBox.width), display: getComputedStyle(panel).display },
    tabs: tabsBox && { w: Math.round(tabsBox.width), wrap: getComputedStyle(tabs).flexWrap },
  };
});
console.log(JSON.stringify(result, null, 1));
await browser.close();