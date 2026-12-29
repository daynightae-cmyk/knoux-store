import { chromium } from '@playwright/test';
import path from 'node:path';
const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3342';
const W = Number(process.argv[3] ?? 1672), H = Number(process.argv[4] ?? 941);
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
const browser = await chromium.launch({ headless: true, args: ARGS });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' });
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() !== 'log' && m.type() !== 'info') logs.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
page.on('pageerror', (e) => logs.push(`pageerror: ${String(e).slice(0, 300)}`));
page.on('requestfailed', (r) => logs.push(`reqfail: ${r.url().slice(0, 120)} ${r.failure()?.errorText}`));
const t0 = Date.now();
await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
for (let i = 0; i < 30; i++) {
  await page.waitForTimeout(3000);
  const st = await page.evaluate(() => ({
    intro: window.__knouxIntro ? window.__knouxIntro.getState() : null,
    complete: window.__knouxIntroComplete ?? null,
    booted: window.__knouxBooted ?? null,
    hasHost: Boolean(document.querySelector('#knoux-intro')),
    hasKx: Boolean(document.querySelector('#knoux-intro .kx-host')),
    id: window.KNOuXIdentity ? 'yes' : 'no',
    t: Math.round(performance.now()),
  }));
  console.log(`t+${Math.round((Date.now() - t0) / 1000)}s`, JSON.stringify(st));
  if (st.intro && (st.intro.state === 'still' || st.intro.state === 'failed' || st.intro.state === 'home')) break;
}
console.log('logs:', JSON.stringify(logs.slice(0, 12), null, 1));
const rects = await page.evaluate(() => {
  const sr = document.querySelector('#knoux-intro .kx-host')?.shadowRoot;
  const q = (s) => sr?.querySelector(s);
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bottom: Math.round(b.bottom), right: Math.round(b.right) }; };
  return { mark: r(q('.kx-mark')), enter: r(q('.kx-enter')), enterText: q('.kx-enter')?.textContent, skipHidden: q('.kx-skip')?.hidden, active: sr?.activeElement?.className, seen: localStorage.getItem('knoux_seen') };
});
console.log('rects:', JSON.stringify(rects));
await page.screenshot({ path: path.resolve(`reverify/splash/_probe/still-${W}x${H}.png`) });
await browser.close();
