import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://127.0.0.1:3311';
const sizes = (process.argv[3] || '1024x1366,768x1024,1440x900').split(',').map((s) => s.split('x').map(Number));
const browser = await chromium.launch();
for (const [width, height] of sizes) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addCookies([{ name: 'knoux-e2e-operator', value: '1', url: new URL(BASE).origin }]);
  await context.addInitScript(() => {
    localStorage.setItem('knoux_seen', '1');
    localStorage.setItem('knoux.sentinel.language', 'en');
    sessionStorage.setItem('knoux-dev-entry-intent', 'Build a real project');
  });
  const page = await context.newPage();
  await page.goto(`${BASE}/build`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
  const launcher = page.getByRole('button', { name: /KNOuX Assistant/ });
  const tab = page.getByRole('tab', { name: 'Assistant', exact: true });
  if (await launcher.count() && await launcher.first().isVisible()) await launcher.first().click();
  else if (await tab.count()) await tab.first().click();
  await page.waitForTimeout(800);
  const boxes = await page.evaluate(() => {
    const out = [];
    const pick = (el, label) => {
      if (!el) { out.push({ label, missing: true }); return; }
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      out.push({ label, w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), display: cs.display, tag: el.tagName, cls: typeof el.className === 'string' ? el.className.slice(0, 60) : '' });
    };
    pick(document.querySelector('select[aria-label="PROFILE / EFFORT"]'), 'profile select');
    pick([...document.querySelectorAll('button')].find((b) => /^Choose model/.test(b.getAttribute('aria-label') || b.textContent || '')), 'model picker');
    for (const b of document.querySelectorAll('[role="dialog"] button, [role="dialog"] select')) {
      const r = b.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) out.push({ label: 'dialog:' + (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 26), w: Math.round(r.width), h: Math.round(r.height) });
    }
    return out;
  });
  console.log('=====', width + 'x' + height);
  for (const b of boxes) console.log(' ', JSON.stringify(b));
  await context.close();
}
await browser.close();
