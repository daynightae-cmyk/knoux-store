import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
await ctx.addInitScript(() => {
  try { sessionStorage.setItem('knoux-site-splash', 'seen'); sessionStorage.setItem('knoux-build-boot', '1'); } catch {}
});
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:3337/build/free-ai-universe', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(12000);

const probe = async (label) => {
  const r = await page.evaluate(() => {
    const root = document.querySelector('[class*="universe"]');
    if (!root) return null;
    const rr = root.getBoundingClientRect();
    const padRight = rr.right - parseFloat(getComputedStyle(root).paddingRight);
    const padLeft = rr.left + parseFloat(getComputedStyle(root).paddingLeft);
    const offenders = [];
    const walk = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > padRight + 0.5 || r.left < padLeft - 0.5)) {
        offenders.push({ tag: el.tagName, cls: String(el.className.baseVal ?? el.className).slice(0, 60), left: Math.round(r.left), right: Math.round(r.right), padLeft: Math.round(padLeft), padRight: Math.round(padRight) });
      }
      for (const c of el.children) walk(c);
    };
    for (const c of root.children) walk(c);
    return { sw: root.scrollWidth, cw: root.clientWidth, offenders: offenders.slice(0, 8) };
  });
  console.log(label, JSON.stringify(r));
};

await probe('initial');
for (const face of ['Provider discovery', 'Model explorer', 'Connection', 'Coding agents', 'Create']) {
  await page.locator('nav[aria-label="Free AI Universe sections"] button', { hasText: face }).first().click();
  await page.waitForTimeout(1200);
  await probe(face);
}
await browser.close();
