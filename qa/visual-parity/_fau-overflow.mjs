import { chromium } from 'playwright';

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
await ctx.addInitScript(() => {
  try { sessionStorage.setItem('knoux-site-splash', 'seen'); sessionStorage.setItem('knoux-build-boot', '1'); } catch {}
});
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3337/build/free-ai-universe', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(12000);
const report = await page.evaluate(() => {
  const root = document.querySelector('[class*="universe"]');
  const out = [];
  const walk = (el, depth) => {
    if (depth > 6) return;
    if (el.scrollWidth > el.clientWidth + 0) {
      out.push({
        depth,
        cls: (el.className && String(el.className).baseVal !== undefined ? String(el.className.baseVal) : String(el.className || '')).slice(0, 90),
        tag: el.tagName,
        cw: el.clientWidth,
        sw: el.scrollWidth,
        ow: Math.round(el.getBoundingClientRect().width),
        text: (el.textContent || '').trim().slice(0, 60),
      });
    }
    for (const child of el.children) walk(child, depth + 1);
  };
  if (root) walk(root, 0);
  return { root: root ? { cw: root.clientWidth, sw: root.scrollWidth } : null, offenders: out.slice(0, 20) };
});
console.log(JSON.stringify(report, null, 2));
await browser.close();
