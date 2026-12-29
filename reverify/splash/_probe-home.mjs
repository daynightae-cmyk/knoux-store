/** Probe returning-visitor Home: mascot placement vs real K elements. */
import { chromium } from '@playwright/test';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3342';
const W = Number(process.argv[3] ?? 1672), H = Number(process.argv[4] ?? 941);
const OUT = path.resolve('reverify/splash/_probe');
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, reducedMotion: 'no-preference' });
await ctx.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch {} });
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
page.on('pageerror', (e) => logs.push(`pageerror: ${String(e).slice(0, 300)}`));
await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
await page.waitForFunction(() => window.__knouxIntro && window.__knouxIntro.getState().state === 'home', undefined, { timeout: 90000 });
await page.waitForTimeout(2500);

const info = await page.evaluate(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bottom: Math.round(b.bottom), right: Math.round(b.right) }; };
  const host = document.querySelector('#knoux-intro');
  const kxHost = host?.querySelector('.kx-host');
  const sr = kxHost?.shadowRoot;
  const canv = [...(host?.querySelectorAll('canvas') ?? [])].map((c) => ({ display: getComputedStyle(c).display, visibility: c.style.visibility, z: getComputedStyle(c).zIndex, cls: c.className }));
  const kxCanvas = sr?.querySelector('canvas.kx-canvas');
  const brand = document.querySelector('.brand');
  const key = document.querySelector('.awakening-key');
  const header = document.querySelector('.site-header');
  const brandR = brand?.getBoundingClientRect();
  const keyR = key?.getBoundingClientRect();
  const spotFor = (b) => {
    if (!b) return null;
    const s = Math.max(0.3, Math.min(0.7, 0.45 * b.width / 110));
    return { s: +s.toFixed(3), x: Math.round(b.left + b.width / 2), y: Math.round(b.top - 2 - 76 * s) };
  };
  return {
    state: window.__knouxIntro.getState(),
    seen: localStorage.getItem('knoux_seen'),
    complete: window.__knouxIntroComplete,
    replayBtn: r(document.querySelector('.header-replay')),
    brand: r(brand),
    brandTag: brand ? `${brand.tagName}.${brand.className}` : null,
    awakeningKey: r(key),
    header: r(header),
    spotBrand: spotFor(brandR),
    spotKey: spotFor(keyR),
    kxCanvasRect: r(kxCanvas),
    kxCanvasStyle: kxCanvas ? { width: kxCanvas.style.width, height: kxCanvas.style.height, transform: kxCanvas.style.transform, visibility: kxCanvas.style.visibility, opacity: kxCanvas.style.opacity } : null,
    canv,
    scrollH: document.documentElement.scrollHeight,
    innerH: innerHeight,
  };
});
console.log(JSON.stringify(info, null, 2));
await page.screenshot({ path: path.join(OUT, `home-${W}x${H}.png`) });
// scroll and shoot hero without header
await page.evaluate(() => window.scrollTo(0, 0));
console.log('logs:', logs);
await browser.close();
