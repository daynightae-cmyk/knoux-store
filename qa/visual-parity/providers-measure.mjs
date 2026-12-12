import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:3000';
const route = process.argv[3] ?? '/build/providers';
const viewport = { width: Number(process.argv[4] ?? 1672), height: Number(process.argv[5] ?? 941) };

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(1500);

const report = await page.evaluate(() => {
  const pick = (selector) => {
    const element = document.querySelector(selector);
    if (!element) return { selector, missing: true };
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      selector,
      box: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) },
      display: style.display,
      gridTemplateColumns: style.gridTemplateColumns,
      overflow: `${style.overflowX}/${style.overflowY}`,
      client: { w: element.clientWidth, h: element.clientHeight },
      scroll: { w: element.scrollWidth, h: element.scrollHeight },
      clippedY: element.scrollHeight - element.clientHeight,
      clippedX: element.scrollWidth - element.clientWidth,
    };
  };
  const clipped = [];
  for (const element of document.querySelectorAll('main *')) {
    const style = getComputedStyle(element);
    if (style.overflowY === 'hidden' || style.overflowX === 'hidden') {
      const over = Math.max(element.scrollHeight - element.clientHeight, element.scrollWidth - element.clientWidth);
      if (over > 2 && element.clientHeight > 20)
        clipped.push({ tag: element.tagName.toLowerCase(), className: String(element.className).slice(0, 90), over, client: `${element.clientWidth}x${element.clientHeight}`, scroll: `${element.scrollWidth}x${element.scrollHeight}` });
    }
  }
  return {
    content: pick('#main-content'),
    root: pick('[data-provider-view]'),
    stage: pick('[data-hero]'),
    header: pick('[class$="__header"]'),
    arena: pick('[class$="__arena"]'),
    leftRail: pick('[class$="__rail"][data-side="left"]'),
    rightRail: pick('[class$="__rail"][data-side="right"]'),
    router: pick('[aria-label="KNOUX model router"]'),
    routerHead: pick('[class$="__routerHead"]'),
    tabs: pick('[aria-label$="router sections"]'),
    routerBody: pick('[class$="__routerBody"]'),
    routerActions: pick('[class$="__routerActions"]'),
    statusStrip: pick('[class$="__statusStrip"]'),
    clippedHidden: clipped.slice(0, 12),
    document: { scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, scrollH: document.documentElement.scrollHeight, clientH: document.documentElement.clientHeight },
  };
});

console.log(JSON.stringify(report, null, 2));
await browser.close();
