import { chromium } from '@playwright/test';

const viewport = { width: Number(process.argv[2] ?? 390), height: Number(process.argv[3] ?? 844) };
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport })).newPage();
await page.goto('http://localhost:3000/build/providers', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(2500);
const report = await page.evaluate(() => {
  const stage = document.querySelector('[data-hero]');
  const stageRect = stage.getBoundingClientRect();
  const offenders = [];
  for (const element of stage.querySelectorAll('*')) {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0) continue;
    const over = Math.round(rect.right - stageRect.right);
    if (over > 1)
      offenders.push({ tag: element.tagName.toLowerCase(), className: String(element.className).slice(0, 80), over, w: Math.round(rect.width), x: Math.round(rect.x) });
  }
  return { stageW: Math.round(stageRect.width), stageScrollW: stage.scrollWidth, offenders: offenders.slice(0, 15) };
});
console.log(JSON.stringify(report, null, 2));
await browser.close();
