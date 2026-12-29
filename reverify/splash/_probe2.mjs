/** Probe: CDP visibility methods, Home inputs/links, reduced still gate with the official mark. */
import { chromium } from '@playwright/test';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';

const BASE_URL = process.argv[2] ?? 'http://127.0.0.1:3342';
const OUT = path.resolve('reverify/splash/_probe');
await mkdir(OUT, { recursive: true });
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
const browser = await chromium.launch({ headless: true, args: ARGS });

// ---- A: CDP visibility probe on a blank page + on returning Home replay
{
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  await page.waitForFunction(() => window.__knouxIntro && window.__knouxIntro.getState().state === 'home', undefined, { timeout: 90000 });
  const cdp = await ctx.newCDPSession(page);
  const methods = [
    ['Emulation.setPageVisibility', { visibility: 'hidden' }],
    ['Emulation.setPageVisibility', { visible: false }],
    ['Page.setWebLifecycleState', { state: 'hidden' }],
    ['Page.setWebLifecycleState', { state: 'frozen' }],
  ];
  const tried = [];
  for (const [m, p] of methods) {
    try { const r = await cdp.send(m, p); tried.push({ m, p, ok: true, r }); } catch (e) { tried.push({ m, p, ok: false, err: String(e.message || e).slice(0, 120) }); }
    const vis = await page.evaluate(() => ({ hidden: document.hidden, vis: document.visibilityState }));
    tried[tried.length - 1].vis = vis;
    if (vis.hidden) { await cdp.send('Page.setWebLifecycleState', { state: 'active' }).catch(() => {}); try { await cdp.send('Emulation.setPageVisibility', { visibility: 'visible' }); } catch {} try { await cdp.send('Emulation.setPageVisibility', { visible: true }); } catch {} }
  }
  console.log('CDP visibility probe:', JSON.stringify(tried, null, 1));
  // bringToFront probe with a second page
  const page2 = await ctx.newPage();
  await page2.goto('about:blank');
  await page.bringToFront();
  await page2.bringToFront();
  await page.waitForTimeout(400);
  console.log('after bringToFront page2, page.hidden =', await page.evaluate(() => document.hidden), 'page2.hidden =', await page2.evaluate(() => document.hidden));
  await page.bringToFront();
  await page.waitForTimeout(400);
  console.log('after bringToFront page, page.hidden =', await page.evaluate(() => document.hidden));

  // Home structure probe
  const home = await page.evaluate(() => {
    const list = (sel) => [...document.querySelectorAll(sel)].map((e) => ({ tag: e.tagName, cls: String(e.className || '').slice(0, 60), text: (e.textContent || '').trim().slice(0, 40), href: e.getAttribute('href') || null })).slice(0, 12);
    return {
      inputs: list('input, textarea, select, [contenteditable="true"]'),
      buildLinks: list('a[href="/build"]').slice(0, 6),
      dialogs: list('dialog, [role="dialog"], [aria-modal="true"]'),
      replayHtml: document.querySelector('.header-replay')?.outerHTML?.slice(0, 300) ?? null,
      brandHtml: document.querySelector('.brand')?.outerHTML?.slice(0, 300) ?? null,
    };
  });
  console.log('HOME:', JSON.stringify(home, null, 1));
  await ctx.close();
}

// ---- B: reduced-motion still at 390x844 and 1672x941 (fresh context)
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
    const cs = (e) => { if (!e) return null; const c = getComputedStyle(e); return { display: c.display, visibility: c.visibility, opacity: c.opacity, animation: c.animationName, minH: c.minHeight, minW: c.minWidth, color: c.color, bg: c.backgroundColor, border: c.borderColor, outline: c.outline }; };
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
