import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:3311';
const browser = await chromium.launch();
for (const [width, height] of [[820, 1180], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { localStorage.setItem('knoux_seen', '1'); localStorage.setItem('knoux.sentinel.language', 'en'); });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/solutions`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const snap = async (label) => {
    const info = await page.evaluate(() => {
      const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), right: Math.round(r.right) }; };
      const sentinel = document.querySelector('[data-sentinel-launcher]');
      const bubble = document.querySelector('[data-sentinel-bubble]');
      const panel = document.querySelector('#sentinel-guide-panel');
      const b = [...document.querySelectorAll('[data-sentinel-bubble] button')].find(x => /settings|الإعدادات/.test(x.textContent || ''));
      return { vw: innerWidth, vh: innerHeight, sentinel: rect(sentinel), bubble: rect(bubble), bubbleDir: bubble?.getAttribute('dir'), bubbleText: (bubble?.textContent || '').trim().slice(0, 40), target: rect(b), panel: rect(panel), active: document.activeElement?.tagName + ':' + (document.activeElement?.textContent || '').trim().slice(0, 20), dialogs: document.querySelectorAll('dialog[open]').length, scrollY: window.scrollY };
    });
    console.log(label, JSON.stringify(info));
  };
  await page.locator('[data-sentinel-launcher] button').first().click();
  await page.waitForTimeout(500);
  await snap('after-open1');
  await page.getByRole('button', { name: 'Sources & settings', exact: true }).click();
  await page.waitForTimeout(500);
  await snap('guide-open');
  await page.locator('#sentinel-guide-panel').getByRole('button', { name: 'العربية', exact: true }).click();
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  await snap('after-escape');
  await page.locator('[data-sentinel-launcher] button').first().click();
  await page.waitForTimeout(600);
  await snap('after-reopen');
  await ctx.close();
}
await browser.close();
