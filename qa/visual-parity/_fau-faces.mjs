import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const outDir = process.argv[2] || 'qa/visual-parity/fau-v2-after';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
await ctx.addInitScript(() => {
  try { sessionStorage.setItem('knoux-site-splash', 'seen'); sessionStorage.setItem('knoux-build-boot', '1'); } catch {}
});
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e).slice(0, 160)));
await page.goto('http://127.0.0.1:3337/build/free-ai-universe', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(20000);

const faces = ['Overview', 'Provider discovery', 'Model explorer', 'Connection', 'Coding agents', 'Create'];
for (const face of faces) {
  const button = page.locator('nav[aria-label="Free AI Universe sections"] button', { hasText: face }).first();
  if (await button.count()) {
    await button.click();
    await page.waitForTimeout(1800);
  }
  const slug = face.toLowerCase().replace(/\s+/g, '-');
  await page.screenshot({ path: `${outDir}/${slug}-1672x941.png` });
  const metrics = await page.evaluate(() => {
    const root = document.querySelector('[class*="universe"]');
    const stack = root?.querySelector('[class*="stack"]');
    return {
      root: root ? { cw: root.clientWidth, sw: root.scrollWidth, ch: root.clientHeight, sh: root.scrollHeight } : null,
      stack: stack ? { cw: stack.clientWidth, sw: stack.scrollWidth, ch: stack.clientHeight, sh: stack.scrollHeight } : null,
      doc: { sh: document.documentElement.scrollHeight, ih: innerHeight },
    };
  });
  console.log(slug, JSON.stringify(metrics));
}
console.log('console errors:', errors.length ? JSON.stringify([...new Set(errors)].slice(0, 6)) : 'none');
await browser.close();
