import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const page = await context.newPage();
await page.goto('http://localhost:3000/build/engineering', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(2000);
const info = await page.evaluate(() => {
  const pick = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const cs = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    return {
      pos: cs.position,
      z: cs.zIndex,
      bg: cs.backgroundColor,
      img: cs.backgroundImage.slice(0, 70),
      opacity: cs.opacity,
      box: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)],
    };
  };
  return {
    starfield: pick('.store-starfield'),
    drawnSky: pick('.dev-drawn-sky'),
    drawnLimb: pick('.dev-drawn-limb'),
    atmosphere: pick('.dev-operational-sky'),
    canvas: !!document.querySelector('.dev-shell__stage canvas'),
    stageBg: pick('.dev-shell__stage'),
    cinematic: pick('.dev-cinematic'),
  };
});
console.log(JSON.stringify(info, null, 1));

// Screenshot compare: with and without panel backgrounds
await page.screenshot({ path: 'K:/Knoux Projects/KNOuX Store/refwork/engineering-stage/probe-with-panels.png' });
await page.addStyleTag({ content: '[class*="__preview"],[class*="__console"],[class*="__intelligence"]{background:transparent !important;backdrop-filter:none !important;box-shadow:none !important;border-color:transparent !important}' });
await page.waitForTimeout(400);
await page.screenshot({ path: 'K:/Knoux Projects/KNOuX Store/refwork/engineering-stage/probe-no-panels.png' });
await browser.close();