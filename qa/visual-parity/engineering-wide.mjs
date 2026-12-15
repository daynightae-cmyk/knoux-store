import { chromium } from 'playwright';

const sizes = [[360, 800], [320, 720]];
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
await page.goto('http://localhost:3000/build/engineering', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(2000);
for (const [w, h] of sizes) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(700);
  const wide = await page.evaluate(() => {
    const content = document.querySelector('main.dev-shell__content');
    const cr = content.getBoundingClientRect();
    const limit = cr.right - 1;
    const out = [];
    for (const el of content.querySelectorAll('*')) {
      const b = el.getBoundingClientRect();
      if (b.width > 0 && b.right > limit) {
        out.push({ cls: (String(el.className).split(' ')[0].split('__').pop()) || el.tagName, right: Math.round(b.right - cr.left), w: Math.round(b.width) });
      }
    }
    const g = document.querySelector('[class*="__grid"]:not([class*="dev-shell"])');
    const gs = g ? getComputedStyle(g) : null;
    const gb = g ? g.getBoundingClientRect() : null;
    return {
      limit: Math.round(cr.width),
      grid: gs ? { cols: gs.gridTemplateColumns, w: Math.round(gb.width), cls: g.className } : null,
      out: out.slice(0, 10),
    };
  });
  console.log(`${w}x${h}`, JSON.stringify(wide));
}
await browser.close();