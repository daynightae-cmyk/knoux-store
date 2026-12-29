// KNOuX local Build audit — live crawl of every /build route (desktop + mobile subset).
// Read-only against http://127.0.0.1:3342. Writes screenshots + JSON evidence into the audit folder.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO = 'K:/Knoux Projects/KNOuX Store/Base';
const { chromium } = await import(pathToFileURL(join(REPO, 'node_modules/playwright/index.mjs')).href);

const BASE = process.env.BASE || 'http://127.0.0.1:3342';
const OUT = 'K:/Knoux Projects/KNOuX Store/Base/reverify/after-phase0';
const SHOTS = join(OUT, 'shots');
const EVID = OUT;
mkdirSync(SHOTS, { recursive: true });
mkdirSync(EVID, { recursive: true });

const ROUTES = [
  ['build', '/build?splash=off'],
  ['build-workspace', '/build?splash=off#workspace'],
  ['build-intro', '/build?splash=off&intro=1'],
  ['build-hub', '/build/hub?splash=off'],
  ['build-ai', '/build/ai?splash=off'],
  ['build-ai-models', '/build/ai/models?splash=off'],
  ['build-ai-providers', '/build/ai/providers?splash=off'],
  ['build-ai-router', '/build/ai/router?splash=off'],
  ['build-ai-senshial', '/build/ai/senshial?splash=off'],
  ['build-ai-control', '/build/ai/control?splash=off'],
  ['build-ai-arena', '/build/ai/arena?splash=off'],
  ['build-ai-usage', '/build/ai/usage?splash=off'],
  ['build-providers', '/build/providers?splash=off'],
  ['build-free-ai-universe', '/build/free-ai-universe?splash=off'],
  ['build-agents', '/build/agents?splash=off'],
  ['build-agents-studio', '/build/agents/studio?splash=off'],
  ['build-agents-workflows', '/build/agents/workflows?splash=off'],
  ['build-agents-director', '/build/agents/director?splash=off'],
  ['build-apps', '/build/apps?splash=off'],
  ['build-market', '/build/market?splash=off'],
  ['build-market-catalog', '/build/market/catalog?splash=off'],
  ['build-market-library', '/build/market/library?splash=off'],
  ['build-market-studio', '/build/market/studio?splash=off'],
  ['build-market-remix', '/build/market/remix?splash=off'],
  ['build-market-template', '/build/market/templates/3d-artist-portfolio?splash=off'],
  ['build-deployments', '/build/deployments?splash=off'],
  ['build-pipeline', '/build/pipeline?splash=off'],
  ['build-platform', '/build/platform?splash=off'],
  ['build-engineering', '/build/engineering?splash=off'],
  ['build-docs', '/build/docs?splash=off'],
  ['build-powershell', '/build/powershell?splash=off'],
  ['build-proof-lab', '/build/proof-lab?splash=off'],
  ['build-proof-lab-new', '/build/proof-lab/new?splash=off'],
  ['build-proof-lab-runs', '/build/proof-lab/runs?splash=off'],
  ['build-services', '/build/services?splash=off'],
  ['build-settings', '/build/settings?splash=off'],
  ['build-terminal', '/build/terminal?splash=off'],
];

const MOBILE = new Set([
  'build', 'build-hub', 'build-ai-models', 'build-ai-router', 'build-ai-senshial', 'build-providers',
  'build-free-ai-universe', 'build-agents', 'build-agents-studio', 'build-apps', 'build-market',
  'build-market-studio', 'build-deployments', 'build-pipeline', 'build-platform', 'build-settings',
  'build-terminal', 'build-engineering', 'build-powershell', 'build-proof-lab',
]);

const SLEEP = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith('--only='))?.slice(7)?.split(',');
const mode = args.find((a) => a.startsWith('--mode='))?.slice(7) || 'both';
const settle = Number(args.find((a) => a.startsWith('--settle='))?.slice(9) || 1800);

const browser = await chromium.launch({ channel: 'msedge', headless: true });

const measure = () => {
  const vis = (el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    if (r.width < 1 || r.height < 1) return false;
    return true;
  };
  const cls = (el) => (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).slice(0, 3).join('.');
  const pathOf = (el) => {
    const parts = [];
    let n = el;
    for (let i = 0; i < 3 && n && n.nodeType === 1; i += 1) {
      parts.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : cls(n) ? '.' + cls(n) : ''));
      n = n.parentElement;
    }
    return parts.join('>');
  };
  const doc = document.documentElement;
  const body = document.body;
  const all = Array.from(body.querySelectorAll('*'));
  const shown = all.filter((el) => vis(el));

  // ---- shell markers
  const shellSel = ['.r3-shell', '.r3-sidebar', '#dev-sidebar', '.dev-shell', '.dev-shell__stage', '.dev-shell__content', '.dev-cinematic', '.ai-center', '.ai-center__tabs', '.build-hub', '.mg-route', '.market-route', '.proof-lab-shell', '.dev-workspace', '.r3-stage', '.r3-header'];
  const shells = {};
  for (const s of shellSel) {
    const el = document.querySelector(s);
    if (el) { const r = el.getBoundingClientRect(); shells[s] = { vis: vis(el), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) }; }
  }
  // sidebar visible heights
  const sideR3 = document.querySelector('.r3-sidebar');
  const sideDev = document.querySelector('#dev-sidebar');
  const visibleNavLinks = Array.from(document.querySelectorAll('nav a, aside a, [class*="sidebar"] a, [class*="nav"] a')).filter(vis);

  // ---- text / fonts
  const textEls = shown.filter((el) => el.children.length === 0 && (el.textContent || '').trim().length > 0 && !['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName));
  const fontSizes = textEls.map((el) => parseFloat(getComputedStyle(el).fontSize)).filter((n) => Number.isFinite(n));
  const tiny = textEls.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 12);
  const small = textEls.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 10);

  // ---- interactive
  const interactive = Array.from(document.querySelectorAll('a, button, input, select, textarea, [role="button"], [role="tab"], [role="link"], [tabindex]:not([tabindex="-1"])')).filter(vis);
  const nameless = interactive.filter((el) => {
    const name = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || el.getAttribute('placeholder') || '').trim();
    const imgAlt = el.querySelector('img[alt]')?.getAttribute('alt') || '';
    return !name && !imgAlt;
  }).slice(0, 15).map((el) => pathOf(el));
  const deadLinks = Array.from(document.querySelectorAll('a')).filter(vis).filter((a) => {
    const h = a.getAttribute('href');
    return !h || h === '#' || h === 'javascript:void(0)';
  }).slice(0, 12).map((a) => ({ text: (a.textContent || '').trim().slice(0, 48), href: a.getAttribute('href') }));

  // ---- images
  const imgs = Array.from(document.querySelectorAll('img'));
  const brokenImgs = imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')).slice(0, 20);
  const noAlt = imgs.filter((i) => !i.hasAttribute('alt')).length;

  // ---- overflow / clipping
  const clipped = [];
  for (const el of shown) {
    if (['HTML', 'BODY'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el);
    const hideX = cs.overflowX === 'hidden' || cs.overflowX === 'clip';
    const hideY = cs.overflowY === 'hidden' || cs.overflowY === 'clip';
    if ((hideX && el.scrollWidth > el.clientWidth + 3) || (hideY && el.scrollHeight > el.clientHeight + 3)) {
      const r = el.getBoundingClientRect();
      if (r.width > 60 && r.height > 24) clipped.push({ el: pathOf(el), dw: el.scrollWidth - el.clientWidth, dh: el.scrollHeight - el.clientHeight, w: Math.round(r.width), h: Math.round(r.height) });
    }
  }
  const clippedTop = clipped.sort((a, b) => (b.dh + b.dw) - (a.dh + a.dw)).slice(0, 15);

  // scrollable ancestors inside page
  const scrollers = shown.filter((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 8 && el.clientHeight > 80).slice(0, 12)
    .map((el) => ({ el: pathOf(el), ch: el.clientHeight, sh: el.scrollHeight, cw: el.clientWidth, sw: el.scrollWidth }));

  // ---- headings / structure
  const heads = Array.from(document.querySelectorAll('h1,h2,h3')).filter(vis).map((h) => ({ t: h.tagName, x: (h.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 90) })).slice(0, 18);
  const regions = Array.from(document.querySelectorAll('[data-region]')).map((e) => e.getAttribute('data-region'));
  const cards = Array.from(document.querySelectorAll('[data-kx-card], .kx-card, [class*="card"], article')).filter(vis).length;
  const buttons = Array.from(document.querySelectorAll('button')).filter(vis);
  const disabledBtns = buttons.filter((b) => b.disabled || b.getAttribute('aria-disabled') === 'true').length;

  // main content bounds
  const main = document.querySelector('main, [role="main"], .dev-shell__content, .r3-stage, #build-workspace, .dev-shell__main') || body;
  const mr = main.getBoundingClientRect();

  return {
    url: location.href,
    title: document.title,
    lang: doc.lang, dir: doc.dir,
    viewport: { w: innerWidth, h: innerHeight },
    doc: { sw: doc.scrollWidth, sh: doc.scrollHeight, cw: doc.clientWidth, ch: doc.clientHeight },
    body: { sw: body.scrollWidth, sh: body.scrollHeight, overflowX: getComputedStyle(body).overflowX, overflowY: getComputedStyle(body).overflowY },
    hOverflow: doc.scrollWidth > innerWidth + 1,
    shells,
    sidebar: { r3: !!sideR3 && vis(sideR3), dev: !!sideDev && vis(sideDev), visibleNavLinks: visibleNavLinks.length },
    main: { tag: main.tagName, cls: cls(main), x: Math.round(mr.x), y: Math.round(mr.y), w: Math.round(mr.width), h: Math.round(mr.height) },
    fonts: { count: fontSizes.length, min: fontSizes.length ? Math.min(...fontSizes) : null, tiny: tiny.length, tinySamples: tiny.slice(0, 8).map((el) => ({ s: getComputedStyle(el).fontSize, t: (el.textContent || '').trim().slice(0, 40), p: pathOf(el) })), small: small.length },
    interactive: { count: interactive.length, buttons: buttons.length, disabledBtns, links: Array.from(document.querySelectorAll('a')).filter(vis).length, inputs: Array.from(document.querySelectorAll('input,select,textarea')).filter(vis).length, nameless, deadLinks },
    imgs: { total: imgs.length, broken: brokenImgs, noAlt },
    clippedCount: clipped.length, clippedTop, scrollers,
    heads, regions, cards,
    textLen: (body.innerText || '').length,
    textHead: (body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 420),
  };
};

async function visit(context, route, width, height, label, fullPage) {
  const page = await context.newPage();
  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const failed = [];
  const badResponses = [];
  const requests = [];
  page.on('console', (m) => {
    const t = m.text();
    if (m.type() === 'error') consoleErrors.push(t.slice(0, 500));
    else if (m.type() === 'warning') consoleWarnings.push(t.slice(0, 300));
  });
  page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 400)));
  page.on('requestfailed', (r) => failed.push({ url: r.url().slice(0, 200), err: r.failure()?.errorText }));
  page.on('response', (r) => {
    const u = r.url();
    if (u.startsWith(BASE) && r.status() >= 400) badResponses.push({ s: r.status(), u: u.replace(BASE, '').slice(0, 200) });
    if (u.includes('/api/')) requests.push({ m: r.request().method(), u: u.replace(BASE, '').slice(0, 160), s: r.status() });
  });
  const t0 = Date.now();
  let status = null; let gotoErr = null;
  try {
    const resp = await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 120000 });
    status = resp ? resp.status() : null;
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  } catch (e) { gotoErr = String(e).slice(0, 300); }
  const loadMs = Date.now() - t0;
  await SLEEP(settle);
  let metrics = null;
  try { metrics = await page.evaluate(measure); } catch (e) { metrics = { error: String(e).slice(0, 300) }; }
  const prefix = join(SHOTS, `${label}-${route.includes('workspace') ? 'workspace' : route.includes('intro=1') ? 'intro' : 'view'}`);
  let shot = null;
  if (fullPage) {
    shot = `${label}.png`;
    try { await page.screenshot({ path: join(SHOTS, shot), fullPage: true }); } catch { shot = null; }
  }
  const viewShot = `${label}-viewport.png`;
  try { await page.screenshot({ path: join(SHOTS, viewShot) }); } catch {}
  const data = {
    label, route, viewport: { width, height }, status, loadMs, finalUrl: page.url().replace(BASE, ''),
    consoleErrors: [...new Set(consoleErrors)].slice(0, 12),
    consoleWarnings: [...new Set(consoleWarnings)].slice(0, 6),
    pageErrors: [...new Set(pageErrors)].slice(0, 8),
    failed: failed.slice(0, 10), badResponses: [...new Map(badResponses.map((b) => [b.u, b])).values()].slice(0, 12),
    api: [...new Map(requests.filter((r) => r.u.startsWith('/api/build') || r.u.startsWith('/api/')).map((r) => [r.m + r.u, r])).values()].slice(0, 20),
    metrics, shot: shot ? `shots/${shot}` : null, viewShot: `shots/${viewShot}`, gotoErr,
  };
  await page.close();
  return data;
}

const results = [];
const pending = [];

for (const [label, route] of ROUTES) {
  if (only && !only.includes(label)) continue;
  pending.push((async () => {
    const ctxD = await browser.newContext({ viewport: { width: 1672, height: 941 }, colorScheme: 'dark', reducedMotion: 'reduce' });
    let data;
    try { data = await visit(ctxD, route, 1672, 941, label, true); } catch (e) { data = { label, route, error: String(e).slice(0, 400) }; }
    await ctxD.close();
    results.push(data);
    writeFileSync(join(EVID, 'crawl-results.json'), JSON.stringify(results, null, 2));
    console.log(`[desktop] ${label} status=${data.status} load=${data.loadMs}ms errs=${data.consoleErrors?.length ?? '?'} pe=${data.pageErrors?.length ?? '?'} hOv=${data.metrics?.hOverflow} clip=${data.metrics?.clippedCount}`);
    if (mode !== 'desktop' && MOBILE.has(label)) {
      const ctxM = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark', reducedMotion: 'reduce', isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      let dm;
      try { dm = await visit(ctxM, route, 390, 844, `${label}-mobile`, true); } catch (e) { dm = { label: `${label}-mobile`, route, error: String(e).slice(0, 400) }; }
      await ctxM.close();
      results.push(dm);
      writeFileSync(join(EVID, 'crawl-results.json'), JSON.stringify(results, null, 2));
      console.log(`[mobile ] ${label} status=${dm.status} load=${dm.loadMs}ms errs=${dm.consoleErrors?.length ?? '?'} hOv=${dm.metrics?.hOverflow} clip=${dm.metrics?.clippedCount}`);
    }
  })());
  // limit parallelism: dev server compile contention
  if (pending.length >= 2) { await Promise.allSettled(pending.splice(0, 2)); }
}
await Promise.allSettled(pending);
await browser.close();
console.log(`DONE routes=${results.length}`);
