/** Probe: V3 mascot on the hero K key vs header brand. */
import { chromium } from '@playwright/test';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3342';
const OUT = path.resolve('reverify/splash/_probe');
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'no-preference' });
await ctx.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
await page.waitForFunction(() => window.__knouxIntro && window.__knouxIntro.getState().state === 'home', undefined, { timeout: 90000 });
await page.waitForTimeout(1500);
await page.evaluate(() => window.__knouxIntro.setMascotTarget('.awakening-key'));
await page.waitForTimeout(2500);
const info = await page.evaluate(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bottom: Math.round(b.bottom), right: Math.round(b.right) }; };
  const host = document.querySelector('#knoux-intro');
  const sr = host?.querySelector('.kx-host')?.shadowRoot;
  const kxCanvas = sr?.querySelector('canvas.kx-canvas');
  return {
    state: window.__knouxIntro.getState(),
    canvas: r(kxCanvas),
    canvasStyle: kxCanvas ? { width: kxCanvas.style.width, height: kxCanvas.style.height, transform: kxCanvas.style.transform } : null,
    key: r(document.querySelector('.awakening-key')),
    figure: r(document.querySelector('.awakening-dock__figure')),
    dock: r(document.querySelector('.awakening-dock')),
    orbit: r(document.querySelector('.awakening-dock__orbit')),
  };
});
console.log(JSON.stringify(info, null, 2));
await page.screenshot({ path: path.join(OUT, 'home-key-target-1672x941.png') });
await browser.close();
