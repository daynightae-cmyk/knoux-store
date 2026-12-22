/** Shared helpers for the V3 acceptance harness (reverify/splash). */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const BASE_URL = process.env.KNOUX_BASE_URL ?? 'http://127.0.0.1:3342';
export const AFTER = path.resolve('reverify/splash/after');
export const ARGS = [
  '--ignore-gpu-blocklist',
  '--autoplay-policy=no-user-gesture-required',
];
/* Full Chromium in new headless mode (real GPU via ANGLE/D3D11): the software
   SwiftShader shell takes 10-30 s per screenshot on this site's glass/blur
   compositor, which makes the 31.4 s film impossible to capture in real time.
   WebGL renderer is recorded in the results for transparency. */
export const LAUNCH = { channel: 'chromium', headless: true, args: ARGS };

export async function ensureDir(dir) {
  await mkdir(dir, { recursive: true });
  return dir;
}

/** Records the host's `knoux:intro-state` CustomEvents before any page script runs. */
export const INIT_EVENTS = () => {
  window.__knouxEvents = [];
  window.addEventListener('knoux:intro-state', (event) => {
    let state = null;
    try {
      state = window.__knouxIntro && typeof window.__knouxIntro.getState === 'function' ? window.__knouxIntro.getState() : null;
    } catch {
      state = null;
    }
    window.__knouxEvents.push({ detail: event.detail ?? null, state, t: Math.round(performance.now()) });
  });
};

export function attachLogs(page, bucket) {
  page.on('console', (m) => {
    const type = m.type();
    if (type === 'error' || type === 'warning') bucket.push({ kind: 'console', type, text: m.text().slice(0, 600) });
  });
  page.on('pageerror', (e) => bucket.push({ kind: 'pageerror', text: String(e).slice(0, 600) }));
  page.on('requestfailed', (r) => bucket.push({ kind: 'requestfailed', url: r.url(), text: `${r.url()} ${r.failure()?.errorText ?? ''}`.slice(0, 300) }));
}

export async function makeShot(ctx, page) {
  const cdp = await ctx.newCDPSession(page);
  return async (name) => {
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
    await writeFile(path.join(AFTER, name), Buffer.from(data, 'base64'));
    return name;
  };
}

/** Runs in the page. Keep self-contained (no closures). */
export function pageSnapshot() {
  const host = document.querySelector('#knoux-intro');
  const kxHost = host ? host.querySelector('.kx-host') : null;
  const sr = kxHost ? kxHost.shadowRoot : null;
  const q = (sel) => (sr ? sr.querySelector(sel) : null);
  const rect = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) };
  };
  const vis = (el) => {
    if (!el) return false;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return !el.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
  };
  const api = window.__knouxIntro;
  let state = null;
  try { state = api && typeof api.getState === 'function' ? api.getState() : null; } catch { state = null; }
  const canvases = [...(host ? host.querySelectorAll('canvas') : [])].map((c) => {
    const cs = getComputedStyle(c);
    return { display: cs.display, visibility: cs.visibility, zIndex: cs.zIndex, pointerEvents: cs.pointerEvents, rect: rect(c), position: cs.position };
  });
  const kxCanvas = q('canvas.kx-canvas');
  const shadowActive = sr ? sr.activeElement : null;
  const replay = document.querySelector('.header-replay');
  const brand = document.querySelector('[data-k-key="knoux-home"]');
  const dockEl = document.querySelector('[data-kx-mascot]');
  const stage = document.querySelector('.awakening-stage');
  return {
    hasHost: Boolean(host),
    hostCount: document.querySelectorAll('#knoux-intro').length,
    hostParent: host && host.parentElement ? host.parentElement.tagName : null,
    hostAriaHidden: host ? host.getAttribute('aria-hidden') : null,
    hostPosition: host ? getComputedStyle(host).position : null,
    hostTransform: host ? getComputedStyle(host).transform : null,
    hasKxHost: Boolean(kxHost),
    rootOpen: q('.kx-root') ? q('.kx-root').classList.contains('kx-open') : null,
    rootPointerEvents: q('.kx-root') ? getComputedStyle(q('.kx-root')).pointerEvents : null,
    rootZ: q('.kx-root') ? getComputedStyle(q('.kx-root')).zIndex : null,
    siteVar: q('.kx-stage') ? q('.kx-stage').style.getPropertyValue('--kx-site') : null,
    state,
    seen: (() => { try { return localStorage.getItem('knoux_seen'); } catch { return null; } })(),
    complete: window.__knouxIntroComplete ?? null,
    events: window.__knouxEvents ?? [],
    gate: { visible: vis(q('.kx-gate')), hidden: q('.kx-gate') ? q('.kx-gate').hidden : null, still: q('.kx-gate') ? q('.kx-gate').classList.contains('kx-still') : null },
    enter: { visible: vis(q('.kx-enter')), hidden: q('.kx-enter') ? q('.kx-enter').hidden : null, text: q('.kx-enter') ? q('.kx-enter').textContent : null, rect: rect(q('.kx-enter')) },
    quiet: { visible: vis(q('.kx-quiet')), hidden: q('.kx-quiet') ? q('.kx-quiet').hidden : null, text: q('.kx-quiet') ? q('.kx-quiet').textContent : null, rect: rect(q('.kx-quiet')) },
    skip: { exists: Boolean(q('.kx-skip')), visible: vis(q('.kx-skip')), hidden: q('.kx-skip') ? q('.kx-skip').hidden : null, text: q('.kx-skip') ? q('.kx-skip').textContent : null, rect: rect(q('.kx-skip')) },
    pause: { visible: vis(q('.kx-pause')), hidden: q('.kx-pause') ? q('.kx-pause').hidden : null, text: q('.kx-pause') ? q('.kx-pause').textContent : null, rect: rect(q('.kx-pause')) },
    mute: { visible: vis(q('.kx-mute')), hidden: q('.kx-mute') ? q('.kx-mute').hidden : null, text: q('.kx-mute') ? q('.kx-mute').textContent : null, rect: rect(q('.kx-mute')) },
    hint: { visible: vis(q('.kx-hint')), text: q('.kx-hint') ? q('.kx-hint').textContent : null, rect: rect(q('.kx-hint')) },
    note: { visible: vis(q('.kx-note')), hidden: q('.kx-note') ? q('.kx-note').hidden : null, text: q('.kx-note') ? q('.kx-note').textContent : null, rect: rect(q('.kx-note')) },
    mark: {
      visible: vis(q('.kx-mark')), rect: rect(q('.kx-mark')),
      display: q('.kx-mark') ? getComputedStyle(q('.kx-mark')).display : null,
      animation: q('.kx-mark') ? getComputedStyle(q('.kx-mark')).animationName : null,
      svg: Boolean(q('.kx-mark-svg')),
      label: q('.kx-mark-svg') ? q('.kx-mark-svg').getAttribute('aria-label') : null,
      role: q('.kx-mark-svg') ? q('.kx-mark-svg').getAttribute('role') : null,
      paths: q('.kx-mark-svg') ? q('.kx-mark-svg').querySelectorAll('path').length : 0,
      viewBox: q('.kx-mark-svg') ? q('.kx-mark-svg').getAttribute('viewBox') : null,
      hasSpanK: Boolean(q('.kx-mark span')),
    },
    whisper: { text: q('.kx-whisper') ? q('.kx-whisper').textContent : null, opacity: q('.kx-whisper') ? Number(getComputedStyle(q('.kx-whisper')).opacity) : null },
    tag: { text: q('.kx-tag') ? q('.kx-tag').textContent : null, opacity: q('.kx-tag') ? Number(getComputedStyle(q('.kx-tag')).opacity) : null },
    name: { text: q('.kx-name') ? q('.kx-name').textContent : null, opacity: q('.kx-name') ? Number(getComputedStyle(q('.kx-name')).opacity) : null },
    rain: q('.kx-rain') ? getComputedStyle(q('.kx-rain')).display : null,
    grain: q('.kx-grain') ? getComputedStyle(q('.kx-grain')).display : null,
    active: shadowActive ? { cls: String(shadowActive.className || ''), text: (shadowActive.textContent || '').trim().slice(0, 40), tag: shadowActive.tagName } : (document.activeElement ? { tag: document.activeElement.tagName, cls: String(document.activeElement.className || '').slice(0, 80), inShadow: false } : null),
    canvases,
    kxCanvas: kxCanvas ? { visibility: kxCanvas.style.visibility, opacity: kxCanvas.style.opacity, rect: rect(kxCanvas), transform: kxCanvas.style.transform, display: getComputedStyle(kxCanvas).display, pointerEvents: getComputedStyle(kxCanvas).pointerEvents } : null,
    replayBtn: replay ? (() => { const cs = getComputedStyle(replay); return { visible: cs.display !== 'none' && cs.visibility !== 'hidden' && replay.getBoundingClientRect().width > 0, text: (replay.textContent || '').trim(), aria: replay.getAttribute('aria-label'), rect: rect(replay) }; })() : null,
    heroKey: rect(document.querySelector('[data-knoux-key="hero"]')),
    brand: rect(brand),
    brandPresent: Boolean(brand),
    siteHeader: Boolean(document.querySelector('.site-header')),
    dock: dockEl ? { present: true, display: getComputedStyle(dockEl).display, visibility: getComputedStyle(dockEl).visibility, rect: rect(dockEl) } : { present: false },
    stage: stage ? { present: true, role: stage.getAttribute('role'), ariaModal: stage.getAttribute('aria-modal') } : { present: false },
    awakening: document.documentElement.dataset.awakening ?? null,
    scriptTag: Boolean(document.querySelector('script[data-knoux-intro]')),
    identityGlobal: typeof window.KNOuXIdentity,
    booted: window.__knouxBooted ?? null,
    h1: Boolean(document.querySelector('h1')),
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    bodyOverflow: getComputedStyle(document.body).overflow,
    htmlOverflow: getComputedStyle(document.documentElement).overflow,
    siteSplashAttr: document.documentElement.getAttribute('data-site-splash'),
    scrollY: window.scrollY,
    scrollH: document.documentElement.scrollHeight,
    innerH: window.innerHeight,
    innerW: window.innerWidth,
    scrollW: document.documentElement.scrollWidth,
    url: location.href,
  };
}

export async function snap(page) {
  return page.evaluate(pageSnapshot);
}

export async function waitState(page, state, timeout = 150000) {
  await page.waitForFunction((want) => {
    const api = window.__knouxIntro;
    return Boolean(api && typeof api.getState === 'function' && api.getState().state === want);
  }, state, { timeout, polling: 100 });
}

export async function getState(page) {
  return page.evaluate(() => {
    const api = window.__knouxIntro;
    return api && typeof api.getState === 'function' ? api.getState() : null;
  });
}

export function summarizeLogs(logs) {
  const consoleErrors = logs.filter((l) => l.kind === 'pageerror' || (l.kind === 'console' && l.type === 'error'));
  const requestFailures = logs.filter((l) => l.kind === 'requestfailed');
  const warnings = logs.filter((l) => l.kind === 'console' && l.type === 'warning');
  const knouxWarnings = warnings.filter((l) => l.text.includes('[KNOuX]'));
  const otherWarnings = warnings.filter((l) => !l.text.includes('[KNOuX]'));
  return {
    consoleErrorCount: consoleErrors.length,
    consoleErrors,
    requestFailureCount: requestFailures.length,
    requestFailures: requestFailures.map((r) => r.url.slice(0, 140)),
    knouxWarnings,
    otherWarningCount: otherWarnings.length,
    otherWarnings: otherWarnings.map((w) => w.text.slice(0, 200)),
  };
}

export function rectsOverlap(a, b, tol = 0) {
  if (!a || !b) return false;
  return a.left < b.right - tol && b.left < a.right - tol && a.top < b.bottom - tol && b.top < a.bottom - tol;
}

export { chromium };
