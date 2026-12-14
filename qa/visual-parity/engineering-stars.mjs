import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const page = await context.newPage();
await page.goto('http://localhost:3000/build/engineering', { waitUntil: 'load', timeout: 120000 });
await page.waitForTimeout(4000);
const info = await page.evaluate(() => {
  const star = document.querySelector('.store-starfield');
  const field = document.querySelector('.dev-cosmic-field');
  const canvas = document.querySelector('.dev-shell__stage canvas');
  const sky = document.querySelector('.dev-operational-sky');
  const describe = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    return {
      tag: el.tagName,
      display: cs.display,
      z: cs.zIndex,
      box: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)],
      phase: el.dataset?.starfieldPhase ?? null,
      blend: cs.mixBlendMode,
    };
  };
  let starPixels = null;
  if (star && star.tagName === 'CANVAS') {
    try {
      const ctx = star.getContext('2d');
      if (ctx) {
        const data = ctx.getImageData(0, 0, Math.min(40, star.width), Math.min(40, star.height)).data;
        let nonzero = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) nonzero += 1;
        starPixels = { w: star.width, h: star.height, nonzero };
      }
    } catch (error) {
      starPixels = String(error);
    }
  }
  return {
    star: describe(star),
    starPixels,
    field: describe(field),
    canvas: describe(canvas),
    sky: describe(sky),
    bodyClass: document.body.className,
    hasCosmic: document.body.querySelectorAll('.dev-cosmic-field').length,
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();