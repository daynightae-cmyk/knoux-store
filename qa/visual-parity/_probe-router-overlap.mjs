import { chromium } from 'playwright';

const sizes = [{ width: 1024, height: 768 }, { width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 820, height: 1180 }, { width: 390, height: 844 }];
const browser = await chromium.launch();
for (const size of sizes) {
  const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    localStorage.setItem('knoux_seen', '1');
    localStorage.setItem('knoux.sentinel.language', 'en');
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:3311/build/ai/router', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1800);
  const out = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('[data-provider-node]')];
    let overlaps = 0;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i].getBoundingClientRect(), b = nodes[j].getBoundingClientRect();
      if (!(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)) overlaps++;
    }
    const stage = document.querySelector('[data-orbital-ring] [class*="orbitalStage"]');
    return { mode: stage?.getAttribute('data-mode'), overlaps, nodes: nodes.length };
  });
  console.log(size.width + 'x' + size.height, JSON.stringify(out));
  await context.close();
}
await browser.close();
