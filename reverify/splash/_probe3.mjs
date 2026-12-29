import { chromium } from '@playwright/test';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3342';
const OUT = path.resolve('reverify/splash/_probe');
await mkdir(OUT, { recursive: true });
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
const browser = await chromium.launch({ headless: true, args: ARGS });
{
  const ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  await page.waitForFunction(() => window.__knouxIntro && window.__knouxIntro.getState().state === 'home', undefined, { timeout: 90000 });
  const home = await page.evaluate(() => {
    const list = (sel) => [...document.querySelectorAll(sel)].map((e) => ({ tag: e.tagName, cls: String(e.className || '').slice(0, 50), text: (e.textContent || '').trim().slice(0, 30), href: e.getAttribute('href') || null, aria: e.getAttribute('aria-label') })).slice(0, 14);
    return {
      inputs: list('input, textarea, select, [contenteditable="true"]'),
      buildLinks: list('a[href="/build"]').slice(0, 8),
      dialogs: list('dialog, [role="dialog"], [aria-modal="true"]'),
      brandHtml: document.querySelector('.brand')?.outerHTML?.slice(0, 260) ?? null,
      replayHtml: document.querySelector('.header-replay')?.outerHTML?.slice(0, 260) ?? null,
    };
  });
  console.log('HOME:', JSON.stringify(home, null, 1));
  await ctx.close();
}
for (const [W, H] of [[390, 844], [1672, 941]]) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  await page.waitForFunction(() => window.__knouxIntro && window.__knouxIntro.getState().state === 'still', undefined, { timeout: 90000 });
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    const sr = document.querySelector('#knoux-intro .kx-host')?.shadowRoot;
    const q = (s) => sr?.querySelector(s);
    const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bottom: Math.round(b.bottom), right: Math.round(b.right) }; };
    const cs = (e) => { if (!e) return null; const c = getComputedStyle(e); return { display: c.display, visibility: c.visibility, opacity: c.opacity, animation: c.animationName, minH: c.minHeight, minW: c.minWidth, color: c.color, bg: c.backgroundColor, border: c.borderColor }; };
    return {
      state: window.__knouxIntro.getState(),
      mark: { rect: r(q('.kx-mark')), style: cs(q('.kx-mark')), svg: Boolean(q('.kx-mark-svg')), paths: q('.kx-mark-svg')?.querySelectorAll('path').length, label: q('.kx-mark-svg')?.getAttribute('aria-label') },
      enter: { rect: r(q('.kx-enter')), style: cs(q('.kx-enter')), text: q('.kx-enter')?.textContent },
      skip: { hidden: q('.kx-skip')?.hidden, rect: r(q('.kx-skip')) },
      quiet: { hidden: q('.kx-quiet')?.hidden },
      note: { hidden: q('.kx-note')?.hidden },
      hint: { rect: r(q('.kx-hint')), display: cs(q('.kx-hint'))?.display },
      controls: r(q('.kx-controls')),
      rain: cs(q('.kx-rain'))?.display,
      grain: cs(q('.kx-grain'))?.display,
      active: sr?.activeElement?.className,
      seen: localStorage.getItem('knoux_seen'),
      complete: window.__knouxIntroComplete ?? null,
    };
  });
  console.log(`STILL ${W}x${H}:`, JSON.stringify(info, null, 1));
  await page.screenshot({ path: path.join(OUT, `still-${W}x${H}.png`) });
  await ctx.close();
}
await browser.close();
