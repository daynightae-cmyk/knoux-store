import { chromium } from '@playwright/test';
const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3342';
const b = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
for (const url of ['/contact', '/build']) {
  await page.goto(`${BASE_URL}${url}?splash=off`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(3500);
  const info = await page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
    return [...document.querySelectorAll('input, textarea')].filter(vis).slice(0, 8).map((e) => ({ tag: e.tagName, type: e.getAttribute('type'), name: e.getAttribute('name'), id: e.id, ph: (e.getAttribute('placeholder') || '').slice(0, 40), aria: e.getAttribute('aria-label') }));
  });
  console.log(url, JSON.stringify(info));
}
await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__knouxIntro && window.__knouxIntro.getState().state === 'home', undefined, { timeout: 150000, polling: 100 });
await page.waitForTimeout(1000);
await page.locator('[data-knoux-key="hero"]').click();
await page.waitForTimeout(1200);
const st = await page.evaluate(() => {
  const stage = document.querySelector('.awakening-stage');
  const sr = document.querySelector('#knoux-intro .kx-host')?.shadowRoot;
  const cv = sr?.querySelector('canvas.kx-canvas');
  return { hasStage: Boolean(stage), ariaModal: stage?.getAttribute('aria-modal'), role: stage?.getAttribute('role'), awakening: document.documentElement.dataset.awakening ?? null, intro: window.__knouxIntro.getState(), cvVis: cv?.style.visibility, active: document.activeElement?.className };
});
console.log('after hero click:', JSON.stringify(st));
await page.keyboard.press('Escape');
await page.waitForTimeout(1600);
const st2 = await page.evaluate(() => {
  const stage = document.querySelector('.awakening-stage');
  const sr = document.querySelector('#knoux-intro .kx-host')?.shadowRoot;
  const cv = sr?.querySelector('canvas.kx-canvas');
  return { hasStage: Boolean(stage), awakening: document.documentElement.dataset.awakening ?? null, intro: window.__knouxIntro.getState(), cvVis: cv?.style.visibility };
});
console.log('after Esc:', JSON.stringify(st2));
await b.close();
