import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
await ctx.addInitScript(() => {
  try { sessionStorage.setItem('knoux-site-splash', 'seen'); sessionStorage.setItem('knoux-build-boot', '1'); } catch {}
});
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3337/build/free-ai-universe', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(12000);

for (let i = 0; i < 5; i += 1) {
  const r = await page.evaluate(() => {
    const root = document.querySelector('[class*="universe"]');
    const before = getComputedStyle(root, '::before');
    return { sw: root.scrollWidth, cw: root.clientWidth, pseudoTransform: before.transform, pseudoInset: before.inset };
  });
  console.log(i, JSON.stringify(r));
  await page.waitForTimeout(3000);
}
await browser.close();
