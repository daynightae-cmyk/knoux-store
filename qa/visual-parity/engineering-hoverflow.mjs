import { chromium } from 'playwright';

const sizes = [[1920, 1080], [1440, 900], [1366, 768], [1024, 768], [820, 1180], [390, 844], [360, 800], [320, 720]];
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const page = await context.newPage();
await page.goto('http://localhost:3000/build/engineering', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(2500);

for (const [width, height] of sizes) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(700);
  const report = await page.evaluate(() => {
    const root = document.querySelector('[class*="workspace"]');
    const bad = [];
    if (root) {
      for (const el of root.querySelectorAll('*')) {
        const cs = getComputedStyle(el);
        if (cs.overflowX === 'visible' && el.scrollWidth - el.clientWidth > 2) {
          bad.push({ cls: (String(el.className).split(' ')[0].split('__').pop()) || el.tagName, dw: el.scrollWidth - el.clientWidth });
        }
      }
    }
    const content = document.querySelector('main.dev-shell__content');
    const grid = document.querySelector('[class*="__grid"]');
    const cols = grid ? getComputedStyle(grid).gridTemplateColumns : null;
    return {
      doc: `${document.documentElement.scrollWidth}/${document.documentElement.clientWidth}`,
      content: content ? `${content.scrollWidth}/${content.clientWidth}` : null,
      cols,
      overflowing: bad.slice(0, 10),
    };
  });
  console.log(`${width}x${height}`, JSON.stringify(report));
}
await browser.close();