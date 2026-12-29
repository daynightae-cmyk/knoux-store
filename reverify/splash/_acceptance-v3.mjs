/**
 * V3 acceptance harness for KNOuX Store — Owner 0.0.5 tests #1..#9.
 * Test #10 is the upstream `tests/e2e.py` suite (run in scratch copies; see ACCEPTANCE.md).
 *
 * Usage:
 *   node reverify/splash/_acceptance-v3.mjs [first|return|fail-bundle|fail-webgl|keys|responsive|reduced|hidden|integration|all]
 *
 * Screenshots go to reverify/splash/after/, results are merged into reverify/splash/after/_results.json.
 * Requires a live dev server (KNOUX_BASE_URL or http://127.0.0.1:3342).
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  AFTER, BASE_URL, INIT_EVENTS, LAUNCH, attachLogs, chromium, ensureDir, getState, makeShot, rectsOverlap, snap, summarizeLogs, waitState,
} from './_lib.mjs';

const RESULTS_PATH = path.join(AFTER, '_results.json');
let results = {};
try { results = JSON.parse(await readFile(RESULTS_PATH, 'utf8')); } catch { results = {}; }

let activeChecks = [];
function makeChecker() {
  const list = [];
  activeChecks = list;
  const check = (name, pass, detail) => {
    const item = { name, pass: !!pass, detail: detail === undefined ? null : detail };
    list.push(item);
    const text = detail === undefined ? '' : '  :: ' + short(detail);
    console.log(`${item.pass ? 'PASS' : 'FAIL'}  ${name}${text}`);
    return item.pass;
  };
  return { list, check };
}
function short(v) {
  let s;
  try { s = typeof v === 'string' ? v : JSON.stringify(v); } catch { s = String(v); }
  if (!s) return '';
  return s.length > 280 ? s.slice(0, 280) + '…' : s;
}

async function newCtx(browser, { viewport = { width: 1672, height: 941 }, reducedMotion = 'no-preference', seen = false, init = null } = {}) {
  const ctx = await browser.newContext({ viewport, reducedMotion });
  await ctx.addInitScript(INIT_EVENTS);
  if (seen) await ctx.addInitScript(() => { try { localStorage.setItem('knoux_seen', '1'); } catch { /* ignore */ } });
  if (init) await ctx.addInitScript(init);
  return ctx;
}

/* Runs in the page (self-contained). Measures the intro's visible control buttons. */
function measureControls() {
  const sr = document.querySelector('#knoux-intro .kx-host')?.shadowRoot;
  const out = { buttons: [], controls: null, vw: innerWidth, vh: innerHeight };
  if (!sr) return out;
  const c = sr.querySelector('.kx-controls');
  if (c) {
    const b = c.getBoundingClientRect();
    const cs = getComputedStyle(c);
    out.controls = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right), bottom: Math.round(b.bottom), display: cs.display, visibility: cs.visibility };
  }
  for (const cls of ['kx-mute', 'kx-pause', 'kx-skip', 'kx-enter', 'kx-quiet']) {
    const e = sr.querySelector('.' + cls);
    if (!e) continue;
    const cs = getComputedStyle(e);
    const b = e.getBoundingClientRect();
    const visible = !e.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && b.width > 0 && b.height > 0;
    if (!visible) continue;
    out.buttons.push({
      cls, text: (e.textContent || '').trim(),
      x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height),
      left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom),
      minH: cs.minHeight, minW: cs.minWidth, bg: cs.backgroundColor,
    });
  }
  return out;
}

/* Runs in the page (self-contained). */
function shadowActive() {
  const sr = document.querySelector('#knoux-intro .kx-host')?.shadowRoot;
  const a = sr?.activeElement;
  return a ? { cls: String(a.className || ''), text: (a.textContent || '').trim().slice(0, 30), tag: a.tagName } : null;
}

const inViewport = (r, W, H, pad = 1) => Boolean(r) && r.left >= -pad && r.top >= -pad && r.right <= W + pad && r.bottom <= H + pad;
const activeInShadow = (page) => page.evaluate(shadowActive);

/* ------------------------------------------------------------------ #1 + #3 */
async function testFirst(browser) {
  const { list, check } = makeChecker();
  const data = { stations: [], shots: [] };
  const ctx = await newCtx(browser, { viewport: { width: 1672, height: 941 } });
  const page = await ctx.newPage();
  const logs = []; attachLogs(page, logs);
  const shot = await makeShot(ctx, page);
  const t0 = Date.now();
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => {
    const a = window.__knouxIntro;
    if (!a || typeof a.getState !== 'function') return false;
    const s = a.getState().state;
    return s === 'film' || s === 'gate' || s === 'still' || s === 'home' || s === 'failed';
  }, undefined, { timeout: 180000, polling: 100 });
  data.mountMs = Date.now() - t0;
  let s = await snap(page);
  check('auto-starts the full film without a gate or click', s.state?.state === 'film', { state: s.state?.state, mountMs: data.mountMs });
  check('first-visit film: gate hidden, no "start film" control shown', s.gate.visible === false && s.gate.hidden === true && s.enter.visible === false, { gate: s.gate, enterVisible: s.enter.visible });
  check('first-visit film: .kx-skip hidden and not visible', s.skip.hidden === true && s.skip.visible === false, s.skip);
  check('first-visit film: focus rests on .kx-pause', (s.active?.cls || '').includes('kx-pause'), s.active);
  check('first-visit film: root open (modal) with pointer-events auto', s.rootOpen === true && s.rootPointerEvents === 'auto', { rootOpen: s.rootOpen, pe: s.rootPointerEvents });
  data.initial = { state: s.state, skip: s.skip, active: s.active, gate: s.gate };

  const STATIONS = [
    { t: 7.15, key: 's1', shot: 'station-01-s1' },
    { t: 9.75, key: 's2', shot: 'station-02-s2' },
    { t: 12.75, key: 's3', shot: 'station-03-s3' },
    { t: 15.5, key: 'knock', shot: 'station-04-knock' },
    { t: 20.35, key: 'shock', shot: 'station-05-shock' },
    { t: 22.05, key: 'open', shot: 'station-06-open' },
    { t: 23.2, key: 'pull', shot: 'station-07-pull' },
    { t: 24.35, key: 'slam', shot: 'station-08-slam' },
    { t: 27.3, key: 'name', shot: 'station-09-name' },
    { t: 28.45, key: 'tag', shot: 'station-10-tag' },
    { t: 29.75, key: 'homeStart', shot: 'station-11-homeStart' },
  ];
  let firstRunChecksDone = false;
  data.tabCycle = [];
  for (const st of STATIONS) {
    try {
      await page.waitForFunction((tt) => {
        const a = window.__knouxIntro; if (!a) return false;
        const x = a.getState();
        return x.state !== 'film' || x.time >= tt;
      }, st.t, { timeout: 30000, polling: 80 });
    } catch (e) {
      data.stations.push({ key: st.key, error: 'timeout waiting for t=' + st.t });
      break;
    }
    const cur = await getState(page);
    if (!cur || cur.state !== 'film') { data.stations.push({ key: st.key, ended: cur }); break; }
    const sn = await snap(page);
    const entry = {
      key: st.key, target: st.t, time: Number(cur.time.toFixed(2)), quiet: cur.quiet,
      whisper: sn.whisper, name: sn.name.opacity, tag: sn.tag.opacity,
      rootOpen: sn.rootOpen, skipHidden: sn.skip.hidden, gateHidden: sn.gate.hidden, siteVar: sn.siteVar,
    };
    data.stations.push(entry);
    const name = `${st.shot}.png`;
    await shot(name); data.shots.push(name);

    if (st.key === 's2' && !firstRunChecksDone) {
      firstRunChecksDone = true;
      const sA = await snap(page);
      const tA = (await getState(page)).time;
      check('first visit: .kx-skip stays hidden, gate stays hidden mid-film', sA.skip.hidden === true && sA.skip.visible === false && sA.gate.visible === false && sA.enter.visible === false, { skip: sA.skip.hidden, skipVisible: sA.skip.visible, gate: sA.gate.visible, enter: sA.enter.visible });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
      const sB = await getState(page);
      check('first visit: Escape does not end/skip the film (still film, time advances)', sB.state === 'film' && sB.time > tA + 0.4, { before: Number(tA.toFixed(2)), after: Number(sB.time.toFixed(2)), state: sB.state });
      const cycle = [];
      for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(150); cycle.push(await activeInShadow(page)); }
      await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(150); cycle.push(await activeInShadow(page));
      data.tabCycle = cycle.map((c) => (c ? c.cls : null));
      const allowed = data.tabCycle.every((c) => c && /kx-(mute|pause)/.test(c));
      check('first visit: Tab cycles only visible controls (mute/pause); never skip/enter/quiet', allowed && data.tabCycle.includes('kx-btn kx-mute') && data.tabCycle.includes('kx-btn kx-pause'), data.tabCycle);
      const sC = await snap(page);
      check('first visit: after keyboard probes skip still hidden, gate hidden, focus on visible control', sC.skip.hidden === true && sC.gate.visible === false && /kx-(pause|mute)/.test(sC.active?.cls || ''), { skip: sC.skip.hidden, gate: sC.gate.visible, active: sC.active });
      data.keyboardProbe = { at: Number(tA.toFixed(2)), afterEsc: sB.state, activeAfter: sC.active };
    }
  }

  const nameStation = data.stations.find((x) => x.key === 'name');
  check('first visit: film still playing past 25 s (no gate timeout / safety timeout)', Boolean(nameStation && nameStation.time > 25 && nameStation.time < 31.4), nameStation);
  const whisperSeen = data.stations.filter((x) => x.whisper && x.whisper.text).map((x) => ({ key: x.key, text: x.whisper.text, opacity: x.whisper.opacity }));
  data.whispers = whisperSeen;
  check('film shows captions (whisper text painted at stations)', whisperSeen.length > 0, whisperSeen.map((w) => w.key + ':' + w.text));
  check('film paints wordmark and tagline near the end', data.stations.some((x) => x.key === 'name' && x.name > 0.05) && data.stations.some((x) => x.key === 'tag' && x.tag > 0.05), data.stations.filter((x) => ['name', 'tag'].includes(x.key)).map((x) => ({ key: x.key, name: x.name, tag: x.tag })));

  await waitState(page, 'home', 45000);
  await page.waitForTimeout(900);
  const home = await snap(page);
  await shot('after-01-home-first.png'); data.shots.push('after-01-home-first.png');
  data.home = { state: home.state, seen: home.seen, complete: home.complete, rootOpen: home.rootOpen, rootPointerEvents: home.rootPointerEvents, gate: home.gate, canvases: home.canvases.map((c) => ({ display: c.display, visibility: c.visibility, z: c.zIndex })), hostCount: home.hostCount, hostParent: home.hostParent, hostAriaHidden: home.hostAriaHidden, hostTransform: home.hostTransform, hostPosition: home.hostPosition };
  data.events = (home.events || []).map((e) => e.detail);
  check('film ends in Home (state home, complete finished)', home.state?.state === 'home' && home.complete === 'finished', { state: home.state?.state, complete: home.complete });
  check('knoux_seen written as "1" only on finished', home.seen === '1', home.seen);
  const completed = (home.events || []).filter((e) => e.detail && e.detail.reason === 'finished');
  check('host received onComplete({reason:"finished"})', completed.length === 1, (home.events || []).map((e) => e.detail));
  check('after film: root closed, pointer-events none, gate not visible', home.rootOpen === false && home.rootPointerEvents === 'none' && home.gate.visible === false, { rootOpen: home.rootOpen, pe: home.rootPointerEvents, gate: home.gate.visible });
  check('after film: world/storm canvases display:none', home.canvases.length === 2 && home.canvases.every((c) => c.display === 'none'), home.canvases.map((c) => ({ display: c.display, z: c.zIndex })));
  check('#knoux-intro is a direct child of body, aria-hidden, no transform, single host', home.hostCount === 1 && home.hostParent === 'BODY' && home.hostAriaHidden === 'true' && home.hostTransform === 'none', { count: home.hostCount, parent: home.hostParent, aria: home.hostAriaHidden, transform: home.hostTransform });
  check('no foreign scripts inside #knoux-intro', (await page.evaluate(() => document.querySelectorAll('#knoux-intro script').length)) === 0);

  const sc = await page.evaluate(() => ({ y: scrollY, sh: document.documentElement.scrollHeight, ih: innerHeight }));
  await page.mouse.move(830, 560);
  await page.mouse.wheel(0, 1000);
  await page.waitForTimeout(700);
  const sc2 = await page.evaluate(() => ({ y: scrollY }));
  data.scroll = { before: sc.y, after: sc2.y, scrollH: sc.sh, innerH: sc.ih, bodyOverflow: home.bodyOverflow, htmlOverflow: home.htmlOverflow };
  if (sc.sh > sc.ih + 8) check('after film: page scrolls with the wheel (no scroll lock)', sc2.y > 0, data.scroll);
  else check('after film: page is not scrollable at this viewport and overflow is not locked hidden', !/hidden/.test(home.bodyOverflow) && !/hidden/.test(home.htmlOverflow), data.scroll);

  const sl = summarizeLogs(logs); data.logs = sl;
  check('no console errors / page errors / failed requests during the film', sl.consoleErrorCount === 0 && sl.requestFailureCount === 0, { errors: sl.consoleErrors, reqFail: sl.requestFailures });
  check('no [KNOuX] warnings during a normal film', sl.knouxWarnings.length === 0, sl.knouxWarnings);
  await ctx.close();
  return { checks: list, data };
}

/* ------------------------------------------------------------------ #2 */
async function testReturn(browser) {
  const { list, check } = makeChecker();
  const data = { shots: [] };
  const ctx = await newCtx(browser, { viewport: { width: 1672, height: 941 }, seen: true });
  const page = await ctx.newPage();
  const logs = []; attachLogs(page, logs);
  const shot = await makeShot(ctx, page);
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => {
    const a = window.__knouxIntro; if (!a) return false;
    const s = a.getState().state;
    return s === 'home' || s === 'film' || s === 'gate' || s === 'failed';
  }, undefined, { timeout: 180000, polling: 100 });
  const s0 = await snap(page);
  check('returning visitor: lands in Home immediately (no film, no gate)', s0.state?.state === 'home' && s0.complete === 'seen' && s0.gate.visible === false, { state: s0.state?.state, complete: s0.complete, gate: s0.gate.visible });
  check('returning visitor: onComplete({reason:"seen"}) delivered', (s0.events || []).some((e) => e.detail && e.detail.reason === 'seen'), (s0.events || []).map((e) => e.detail));
  check('returning visitor: knoux_seen stays "1"', s0.seen === '1', s0.seen);
  await page.waitForTimeout(1200);
  const s1 = await snap(page);
  const cv = s1.kxCanvas, key = s1.heroKey;
  check('returning visitor: mascot canvas visible in Home', Boolean(cv && cv.visibility === 'visible' && cv.opacity === '1' && cv.rect && cv.rect.w > 0 && cv.rect.h > 0), cv);
  const aligned = Boolean(cv && key) && Math.abs((cv.rect.left + cv.rect.w / 2) - (key.left + key.w / 2)) <= 24 && cv.rect.bottom > key.top - 6 && cv.rect.bottom < key.bottom;
  check('mascot sits above the real hero K key (centred, feet at key top)', aligned, { canvas: cv?.rect, key });
  check('mascot canvas does not intersect header brand or replay button', !rectsOverlap(cv?.rect, s1.brand) && !rectsOverlap(cv?.rect, s1.replayBtn?.rect), { brand: s1.brand, replay: s1.replayBtn?.rect });
  check('replay button visible in Home and ≥44px', Boolean(s1.replayBtn && s1.replayBtn.visible) && s1.replayBtn.rect.w >= 44 && s1.replayBtn.rect.h >= 44, s1.replayBtn);
  await shot('after-02-home-returning.png'); data.shots.push('after-02-home-returning.png');

  // Replay #1 — real click on the header button
  await page.locator('.header-replay').click();
  await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'film', undefined, { timeout: 8000, polling: 50 });
  await page.waitForTimeout(1300);
  const f1 = await snap(page);
  check('replay #1: state film, quiet=false, skip visible, focus on skip', f1.state?.state === 'film' && f1.state?.quiet === false && f1.skip.visible === true && (f1.active?.cls || '').includes('kx-skip'), { st: f1.state, skip: f1.skip.visible, active: f1.active });
  check('replay #1: film time advances', f1.state?.time > 0.6, f1.state?.time);
  await shot('after-02-replay-film.png'); data.shots.push('after-02-replay-film.png');
  await page.keyboard.press('Escape');
  await waitState(page, 'home', 5000);
  await page.waitForTimeout(500);
  const h1 = await snap(page);
  check('replay #1: Escape ends the returning film (complete skipped, knoux_seen unchanged)', h1.state?.state === 'home' && h1.complete === 'skipped' && h1.seen === '1', { complete: h1.complete, seen: h1.seen, state: h1.state?.state });

  // Replay #2 — real click on the skip button inside the shadow root
  await page.locator('.header-replay').click();
  await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'film', undefined, { timeout: 8000, polling: 50 });
  await page.waitForTimeout(700);
  const f2 = await snap(page);
  check('replay #2: state film, quiet=false, skip visible', f2.state?.state === 'film' && f2.state?.quiet === false && f2.skip.visible === true, { st: f2.state, skipVisible: f2.skip.visible });
  await page.locator('.kx-skip').click();
  await waitState(page, 'home', 5000);
  await page.waitForTimeout(500);
  const h2 = await snap(page);
  check('replay #2: Skip button ends the film (complete skipped, seen still 1)', h2.state?.state === 'home' && h2.complete === 'skipped' && h2.seen === '1', { complete: h2.complete, seen: h2.seen, state: h2.state?.state });
  check('replay button returns after each replay', Boolean(h2.replayBtn?.visible), h2.replayBtn);
  await shot('after-02-home-after-replays.png'); data.shots.push('after-02-home-after-replays.png');
  data.events = (h2.events || []).map((e) => e.detail);
  const sl = summarizeLogs(logs); data.logs = sl;
  check('no console errors during returning flow', sl.consoleErrorCount === 0 && sl.requestFailureCount === 0, { errors: sl.consoleErrors, reqFail: sl.requestFailures });
  await ctx.close();
  return { checks: list, data };
}

/* ------------------------------------------------------------------ #4a */
async function testFailBundle(browser) {
  const { list, check } = makeChecker();
  const data = { shots: [] };
  const ctx = await newCtx(browser, { viewport: { width: 1440, height: 900 } });
  await ctx.route('**/vendor/knoux-identity/knoux-identity.iife.js', (route) => route.abort());
  const page = await ctx.newPage();
  const logs = []; attachLogs(page, logs);
  const shot = await makeShot(ctx, page);
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__knouxIntroComplete === 'fallback', undefined, { timeout: 90000, polling: 100 });
  /* host hero reveal (opacity 0 -> 1) needs ~2.4 s in dev; see
     reverify/splash/_probe-fail-reveal.mjs before taking the evidence shot. */
  await page.waitForTimeout(2600);
  const s = await snap(page);
  const sl = summarizeLogs(logs);
  data.state = s.state; data.complete = s.complete; data.booted = s.booted; data.identityGlobal = s.identityGlobal; data.logs = sl;
  check('bundle blocked: site opens normally (h1 present, no #knoux-intro host)', s.h1 === true && s.hasHost === false && s.hostCount === 0, { h1: s.h1, hasHost: s.hasHost, hostCount: s.hostCount });
  check('bundle blocked: runtime state is failed and host complete is fallback', s.state?.state === 'failed' && s.complete === 'fallback', { state: s.state, complete: s.complete });
  check('bundle blocked: console warning "[KNOuX] intro disabled, continuing without it:"', sl.knouxWarnings.some((w) => w.text.includes('[KNOuX] intro disabled, continuing without it:')), sl.knouxWarnings.map((w) => w.text));
  check('bundle blocked: runtime script tag cleaned up, global not defined', s.scriptTag === false && s.identityGlobal === 'undefined', { scriptTag: s.scriptTag, identityGlobal: s.identityGlobal });
  check('bundle blocked: only the vendor bundle request failed', sl.requestFailures.length === 1 && sl.requestFailures[0].includes('/vendor/knoux-identity/knoux-identity.iife.js'), sl.requestFailures);
  const nonResourceErrors = sl.consoleErrors.filter((e) => !/Failed to load resource/i.test(e.text));
  check('bundle blocked: no unexpected console/page errors', nonResourceErrors.length === 0, nonResourceErrors);
  await shot('after-04a-bundle-blocked.png'); data.shots.push('after-04a-bundle-blocked.png');
  const link = page.locator('a[href="/build"]').first();
  await link.click();
  await page.waitForURL((u) => new URL(u).pathname === '/build', { timeout: 90000 });
  await page.waitForTimeout(1200);
  const b = await snap(page);
  check('bundle blocked: site is interactive (real link click navigates to /build)', new URL(page.url()).pathname === '/build' && b.hasHost === false, { url: page.url() });
  await ctx.close();
  return { checks: list, data };
}

/* ------------------------------------------------------------------ #4b */
async function testFailWebgl(browser) {
  const { list, check } = makeChecker();
  const data = { shots: [] };
  const ctx = await newCtx(browser, {
    viewport: { width: 1440, height: 900 },
    init: () => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (typeof type === 'string' && type.toLowerCase().includes('webgl')) return null;
        return orig.call(this, type, ...rest);
      };
    },
  });
  const page = await ctx.newPage();
  const logs = []; attachLogs(page, logs);
  const shot = await makeShot(ctx, page);
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__knouxIntroComplete === 'fallback', undefined, { timeout: 150000, polling: 100 });
  await page.waitForTimeout(2600);
  const s = await snap(page);
  const sl = summarizeLogs(logs);
  data.state = s.state; data.complete = s.complete; data.hasHost = s.hasHost; data.hasKxHost = s.hasKxHost; data.logs = sl;
  check('WebGL unavailable: site opens normally (h1 present, intro host torn down)', s.h1 === true && s.hasHost === false && s.hasKxHost === false, { h1: s.h1, hasHost: s.hasHost, hasKxHost: s.hasKxHost });
  check('WebGL unavailable: runtime state failed, host complete fallback', s.state?.state === 'failed' && s.complete === 'fallback', { state: s.state, complete: s.complete });
  check('WebGL unavailable: console warning "[KNOuX] intro disabled, continuing without it:"', sl.knouxWarnings.some((w) => w.text.includes('[KNOuX] intro disabled, continuing without it:')), sl.knouxWarnings.map((w) => w.text));
  const pageErrors = sl.consoleErrors.filter((e) => e.kind === 'pageerror');
  check('WebGL unavailable: no uncaught page errors from the intro', pageErrors.length === 0, pageErrors);
  await shot('after-04b-webgl-blocked.png'); data.shots.push('after-04b-webgl-blocked.png');
  const bodyLen = await page.evaluate(() => document.body.innerText.length);
  data.bodyLen = bodyLen;
  check('WebGL unavailable: page content is rendered and readable', bodyLen > 300, { bodyLen });
  await ctx.close();
  return { checks: list, data };
}

/* ------------------------------------------------------------------ #5 */
async function testKeys(browser) {
  const { list, check } = makeChecker();
  const data = { shots: [] };
  const ctx = await newCtx(browser, { viewport: { width: 1440, height: 900 }, seen: true });
  const page = await ctx.newPage();
  const logs = []; attachLogs(page, logs);
  const shot = await makeShot(ctx, page);
  await page.goto(`${BASE_URL}/contact`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => {
    const a = window.__knouxIntro;
    return Boolean(a && typeof a.getState === 'function' && a.getState().state === 'home');
  }, undefined, { timeout: 180000, polling: 100 });
  await page.waitForTimeout(900);

  const nameInput = page.locator('#name');
  await nameInput.click();
  await page.keyboard.type('K');
  const v1 = await nameInput.inputValue();
  check('typing "K" into a real host field types the letter', v1 === 'K', { value: v1 });
  await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
  await page.keyboard.press('KeyK');
  await page.waitForTimeout(700);
  const s1 = await snap(page);
  check('pressing K in Home (focus outside the intro) does not start the film', s1.state?.state === 'home' && s1.rootOpen === false, { state: s1.state?.state, rootOpen: s1.rootOpen });

  await page.locator('.header-replay').click();
  await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'film', undefined, { timeout: 8000, polling: 50 });
  await page.waitForTimeout(500);
  const cycle = [];
  for (let i = 0; i < 5; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(150); cycle.push(await activeInShadow(page)); }
  data.tabCycle = cycle.map((c) => (c ? c.cls : null));
  check('Tab in film cycles only visible controls (mute/pause/skip)', data.tabCycle.every((c) => c && /kx-(mute|pause|skip)/.test(c)) && data.tabCycle.includes('kx-btn kx-skip'), data.tabCycle);

  // host field still receives keys while the film plays
  await page.evaluate(() => { const i = document.querySelector('#name'); i.focus(); i.value = ''; });
  await page.keyboard.type('Kx');
  const v2 = await page.evaluate(() => document.querySelector('#name').value);
  const s2 = await getState(page);
  check('host field still receives "Kx" while the film plays', v2 === 'Kx', { value: v2 });
  check('film keeps playing while typing in a host field', s2.state === 'film', { state: s2.state, time: Number((s2.time ?? 0).toFixed(2)) });

  // Escape outside the intro does not end the film; focus inside the intro makes it work
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const s3 = await getState(page);
  check('Escape while focus is in a host field does not end the film', s3.state === 'film', { state: s3.state });
  await page.locator('.kx-skip').focus();
  await page.keyboard.press('Escape');
  await waitState(page, 'home', 5000);
  const s4 = await snap(page);
  check('Escape with focus inside the intro (returning film) skips to Home', s4.state?.state === 'home' && s4.complete === 'skipped', { state: s4.state?.state, complete: s4.complete });

  const sl = summarizeLogs(logs); data.logs = sl;
  check('keyboard test: no console errors', sl.consoleErrorCount === 0, sl.consoleErrors);
  await ctx.close();
  return { checks: list, data };
}

/* ------------------------------------------------------------------ #6 */
async function testResponsive(browser) {
  const { list, check } = makeChecker();
  const data = { still: {}, film: {}, home: {}, shots: [] };
  const SIZES = [[360, 640], [390, 844], [1440, 900], [1672, 941]];

  // Still gate (reduced motion) at all four sizes
  for (const [W, H] of SIZES) {
    const ctx = await newCtx(browser, { viewport: { width: W, height: H }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const logs = []; attachLogs(page, logs);
    const shot = await makeShot(ctx, page);
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'still', undefined, { timeout: 180000, polling: 100 });
    await page.waitForTimeout(900);
    const s = await snap(page);
    const ctl = await page.evaluate(measureControls);
    const key = `${W}x${H}`;
    data.still[key] = { mark: s.mark.rect, enter: s.enter.rect, hint: s.hint.visible, quiet: s.quiet.visible, note: s.note.visible, controls: ctl, innerW: s.innerW, innerH: s.innerH, scrollW: s.scrollW, scrollH: s.scrollH };
    const mk = s.mark.rect, en = s.enter.rect;
    check(`[${key}] still: KNOuX mark crest visible inside viewport (svg, 4 paths, role img)`, s.mark.visible && s.mark.svg && s.mark.paths === 4 && s.mark.role === 'img' && s.mark.label === 'KNOuX' && inViewport(mk, W, H), { mark: mk, visible: s.mark.visible });
    check(`[${key}] still: "دخول" button visible, ≥44px, inside viewport`, s.enter.visible && s.enter.text === 'دخول' && en && en.w >= 44 && en.h >= 44 && inViewport(en, W, H), { enter: en, text: s.enter.text });
    check(`[${key}] still: mark and enter do not overlap`, !rectsOverlap(mk, en), { mark: mk, enter: en });
    check(`[${key}] still: skip/quiet/note/hint hidden, no horizontal overflow`, s.skip.hidden === true && s.quiet.visible === false && s.note.visible === false && s.hint.visible === false && s.scrollW <= s.innerW, { skip: s.skip.hidden, quiet: s.quiet.visible, note: s.note.visible, hint: s.hint.visible, scrollW: s.scrollW, innerW: s.innerW });
    const ctlOk = ctl.buttons.every((b) => b.w >= 44 && b.h >= 44 && inViewport(b, W, H));
    check(`[${key}] still: every visible control button ≥44px and inside viewport`, ctlOk, ctl.buttons);
    await shot(`after-06-still-${key}.png`); data.shots.push(`after-06-still-${key}.png`);
    const sl = summarizeLogs(logs);
    check(`[${key}] still: no console errors`, sl.consoleErrorCount === 0, sl.consoleErrors);
    await ctx.close();
  }

  // Home header + film controls across sizes (one returning context)
  {
    const ctx = await newCtx(browser, { viewport: { width: 360, height: 640 }, seen: true });
    const page = await ctx.newPage();
    const logs = []; attachLogs(page, logs);
    const shot = await makeShot(ctx, page);
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'home', undefined, { timeout: 180000, polling: 100 });
    await page.waitForTimeout(900);
    for (const [W, H] of [[360, 640], [390, 844]]) {
      await page.setViewportSize({ width: W, height: H });
      await page.waitForTimeout(600);
      const s = await snap(page);
      const rp = s.replayBtn?.rect;
      data.home[`${W}x${H}`] = { scrollW: s.scrollW, innerW: s.innerW, replay: rp, brand: s.brand, replayVisible: s.replayBtn?.visible };
      check(`[${W}x${H}] home: no horizontal overflow with replay button in header`, s.scrollW <= s.innerW, { scrollW: s.scrollW, innerW: s.innerW });
      check(`[${W}x${H}] home: replay button visible, ≥44px, inside viewport`, Boolean(s.replayBtn?.visible) && rp && rp.w >= 44 && rp.h >= 44 && rp.left >= 0 && rp.right <= W, rp);
      await shot(`after-06-home-${W}x${H}.png`); data.shots.push(`after-06-home-${W}x${H}.png`);
    }
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(400);
    await page.locator('.header-replay').click();
    await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'film', undefined, { timeout: 8000, polling: 50 });
    await page.waitForTimeout(900);
    for (const [W, H] of SIZES) {
      await page.setViewportSize({ width: W, height: H });
      await page.waitForTimeout(800);
      const ctl = await page.evaluate(measureControls);
      const st = await getState(page);
      const key = `${W}x${H}`;
      const names = ctl.buttons.map((b) => b.cls);
      const sized = ctl.buttons.length === 3 && ctl.buttons.every((b) => b.w >= 44 && b.h >= 44 && inViewport(b, W, H));
      let overlap = false;
      for (let i = 0; i < ctl.buttons.length; i++) for (let j = i + 1; j < ctl.buttons.length; j++) if (rectsOverlap(ctl.buttons[i], ctl.buttons[j])) overlap = true;
      data.film[key] = { state: st?.state, names, buttons: ctl.buttons.map((b) => ({ c: b.cls, w: b.w, h: b.h, l: b.left, r: b.right, t: b.top, b: b.bottom })), overlap, controls: ctl.controls };
      check(`[${key}] film: mute/pause/skip visible, ≥44px, inside viewport, no overlap`, st?.state === 'film' && sized && !overlap, { names, overlap, buttons: data.film[key].buttons });
      if (W === 360 || W === 1672) { await shot(`after-06-film-${key}.png`); data.shots.push(`after-06-film-${key}.png`); }
    }
    await page.keyboard.press('Escape');
    await waitState(page, 'home', 5000);
    const sl = summarizeLogs(logs); data.logs = sl;
    check('responsive flow: no console errors', sl.consoleErrorCount === 0, sl.consoleErrors);
    await ctx.close();
  }
  return { checks: list, data };
}

/* ------------------------------------------------------------------ #7 */
async function testReduced(browser) {
  const { list, check } = makeChecker();
  const data = { shots: [] };
  const ctx = await newCtx(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const logs = []; attachLogs(page, logs);
  const shot = await makeShot(ctx, page);
  const T0 = Date.now();
  const lap = (m) => console.log(`  [lap ${((Date.now() - T0) / 1000).toFixed(1)}s] ${m}`);
  lap('goto');
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  lap('domcontentloaded');
  await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'still', undefined, { timeout: 180000, polling: 100 });
  lap('still');
  await page.waitForTimeout(700);
  const f1 = await page.evaluate(() => window.__knouxIntro.debug?.stats?.().frames ?? null);
  await page.waitForTimeout(1600);
  const f2 = await page.evaluate(() => window.__knouxIntro.debug?.stats?.().frames ?? null);
  const s = await snap(page);
  data.still = { state: s.state, mark: s.mark, enter: s.enter, skip: s.skip, quiet: s.quiet, note: s.note, hint: s.hint, rain: s.rain, grain: s.grain, active: s.active, frames: [f1, f2], seen: s.seen, complete: s.complete };
  check('reduced motion: lands in still gate (state still, reducedMotion true)', s.state?.state === 'still' && s.state?.reducedMotion === true, s.state);
  check('reduced motion: skip hidden, quiet/note/hint hidden', s.skip.hidden === true && s.skip.visible === false && s.quiet.hidden === true && s.note.hidden === true && s.hint.visible === false, { skip: s.skip.hidden, skipVisible: s.skip.visible, quiet: s.quiet.hidden, note: s.note.hidden, hint: s.hint.visible });
  check('reduced motion: enter button says "دخول" and holds focus', s.enter.visible && s.enter.text === 'دخول' && (s.active?.cls || '').includes('kx-enter'), { text: s.enter.text, active: s.active });
  check('reduced motion: official KNOuX mark (svg, 4 paths, role img, label KNOuX) visible, animation none', s.mark.visible && s.mark.svg && s.mark.paths === 4 && s.mark.role === 'img' && s.mark.label === 'KNOuX' && s.mark.animation === 'none', s.mark);
  check('reduced motion: rain/grain disabled', s.rain === 'none' && s.grain === 'none', { rain: s.rain, grain: s.grain });
  check('reduced motion: no render loop in still (frame counter frozen)', f1 !== null && f1 === f2, { f1, f2 });
  check('reduced motion: knoux_seen not written, no onComplete yet', s.seen === null && s.complete === null, { seen: s.seen, complete: s.complete });
  await shot('after-07-still-1440x900.png'); data.shots.push('after-07-still-1440x900.png');
  lap('shot still');
  await page.locator('.kx-enter').click();
  lap('clicked enter');
  await waitState(page, 'home', 5000);
  lap('home');
  await page.waitForTimeout(700);
  const h = await snap(page);
  check('reduced motion: real click on "دخول" opens Home (complete reduced)', h.state?.state === 'home' && h.complete === 'reduced', { state: h.state?.state, complete: h.complete });
  check('reduced motion: knoux_seen still not written after reduced exit', h.seen === null, h.seen);
  check('reduced motion: site usable after exit (h1 visible, replay visible)', h.h1 === true && Boolean(h.replayBtn?.visible), { h1: h.h1, replay: h.replayBtn?.visible });
  await shot('after-07-home-reduced.png'); data.shots.push('after-07-home-reduced.png');
  lap('home shot');
  await page.locator('.header-replay').click();
  lap('replay clicked');
  await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'still', undefined, { timeout: 5000, polling: 50 });
  lap('still again');
  const r = await snap(page);
  check('reduced motion: Replay film returns to the still gate (no film)', r.state?.state === 'still' && r.skip.hidden === true && r.enter.text === 'دخول', { state: r.state?.state, enter: r.enter.text, skipHidden: r.skip.hidden });
  await page.locator('.kx-enter').click();
  await waitState(page, 'home', 5000);
  const h2 = await snap(page);
  check('reduced motion: still enter works again; knoux_seen remains unset', h2.state?.state === 'home' && h2.seen === null, { state: h2.state?.state, seen: h2.seen });
  data.events = (h2.events || []).map((e) => e.detail);
  const sl = summarizeLogs(logs); data.logs = sl;
  check('reduced motion: no console errors', sl.consoleErrorCount === 0, sl.consoleErrors);
  await ctx.close();
  return { checks: list, data };
}

/* ------------------------------------------------------------------ #8 */
async function testHidden(browser) {
  const { list, check } = makeChecker();
  const data = {};
  const ctx = await newCtx(browser, { viewport: { width: 1440, height: 900 }, seen: true });
  const page = await ctx.newPage();
  const logs = []; attachLogs(page, logs);
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'home', undefined, { timeout: 180000, polling: 100 });
  await page.waitForTimeout(600);
  await page.locator('.header-replay').click();
  await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'film', undefined, { timeout: 8000, polling: 50 });
  await page.waitForTimeout(1100);
  const before = await getState(page);
  const hide = await page.evaluate(() => {
    try {
      window.__kxVis = { hidden: true };
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__kxVis.hidden });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (window.__kxVis.hidden ? 'hidden' : 'visible') });
    } catch (e) { return { ok: false, err: String(e) }; }
    document.dispatchEvent(new Event('visibilitychange'));
    return { ok: true, hidden: document.hidden, vis: document.visibilityState };
  });
  await page.waitForTimeout(500);
  const paused = await getState(page);
  await page.waitForTimeout(1300);
  const paused2 = await getState(page);
  data.hide = { before: Number(before.time.toFixed(2)), hide, paused, paused2 };
  check('tab hidden: runtime pauses (pausedByHidden=true, paused=true)', hide.ok === true && paused.pausedByHidden === true && paused.paused === true, { hide, paused: { paused: paused.paused, pausedByHidden: paused.pausedByHidden, time: paused.time } });
  check('tab hidden: film time is frozen while hidden', Math.abs(paused2.time - paused.time) < 0.001, { t1: paused.time, t2: paused2.time });
  const show = await page.evaluate(() => {
    window.__kxVis.hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    return { hidden: document.hidden, vis: document.visibilityState };
  });
  await page.waitForTimeout(1000);
  const resumed = await getState(page);
  data.show = { show, resumed };
  check('tab visible again: runtime resumes (pausedByHidden=false, paused=false, time advances)', resumed.pausedByHidden === false && resumed.paused === false && resumed.time > paused2.time + 0.35, { resumed: { paused: resumed.paused, pausedByHidden: resumed.pausedByHidden, time: Number(resumed.time.toFixed(2)) }, was: Number(paused2.time.toFixed(2)) });
  await page.keyboard.press('Escape');
  await waitState(page, 'home', 5000);
  const end = await snap(page);
  check('tab visibility flow ends cleanly (home, skipped)', end.state?.state === 'home' && end.complete === 'skipped', { state: end.state?.state, complete: end.complete });
  const sl = summarizeLogs(logs); data.logs = sl;
  check('tab hidden flow: no console errors', sl.consoleErrorCount === 0, sl.consoleErrors);
  await ctx.close();
  return { checks: list, data };
}

/* ------------------------------------------------------------------ #9 */
async function testIntegration(browser) {
  const { list, check } = makeChecker();
  const data = { shots: [] };
  {
    const ctx = await newCtx(browser, { viewport: { width: 1672, height: 941 }, seen: true });
    const page = await ctx.newPage();
    const logs = []; attachLogs(page, logs);
    const shot = await makeShot(ctx, page);
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(() => window.__knouxIntro?.getState().state === 'home', undefined, { timeout: 180000, polling: 100 });
    await page.waitForTimeout(1500);
    const s = await snap(page);
    const cv = s.kxCanvas?.rect, key = s.heroKey, rp = s.replayBtn?.rect;
    check('home: mascot canvas visible with pointer-events none; root pointer-events none', s.kxCanvas?.visibility === 'visible' && s.kxCanvas?.pointerEvents === 'none' && s.rootPointerEvents === 'none' && s.rootOpen === false, { cv: s.kxCanvas?.visibility, pe: s.kxCanvas?.pointerEvents, rootPe: s.rootPointerEvents });
    check('home: mascot canvas clear of header brand and header replay button', !rectsOverlap(cv, s.brand) && !rectsOverlap(cv, rp), { cv, brand: s.brand, replay: rp });
    check('home: world/storm canvases display:none after the intro', s.canvases.length === 2 && s.canvases.every((c) => c.display === 'none'), s.canvases.map((c) => ({ display: c.display, z: c.zIndex })));
    const hits = await page.evaluate(() => {
      const center = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
      const at = (pt) => { if (!pt) return null; const el = document.elementFromPoint(pt.x, pt.y); return el ? { tag: el.tagName, cls: String(el.className || '').slice(0, 60), inBrand: Boolean(el.closest && el.closest('.brand')), inReplay: Boolean(el.closest && el.closest('.header-replay')), inHero: Boolean(el.closest && el.closest('[data-knoux-key="hero"]')) } : null; };
      return { brand: at(center(document.querySelector('.brand'))), replay: at(center(document.querySelector('.header-replay'))), hero: at(center(document.querySelector('[data-knoux-key="hero"]'))) };
    });
    data.hits = hits;
    check('home: brand, replay and hero K are the real hit targets (nothing covers them)', hits.brand?.inBrand === true && hits.replay?.inReplay === true && hits.hero?.inHero === true, hits);
    await shot('after-09-home-returning.png'); data.shots.push('after-09-home-returning.png');

    await page.locator('[data-knoux-key="hero"]').click();
    await page.waitForFunction(() => Boolean(document.querySelector('.awakening-stage')), undefined, { timeout: 10000, polling: 100 });
    await page.waitForTimeout(1000);
    const open = await snap(page);
    data.awakeningOpen = { stage: open.stage, awakening: open.awakening, presence: open.state?.presence, cv: open.kxCanvas?.visibility };
    check('hero K click opens the real Awakening dialog (role dialog, aria-modal)', open.stage.present && open.stage.role === 'dialog' && open.stage.ariaModal === 'true' && open.awakening === 'open', data.awakeningOpen);
    check('V3 mascot hides while [aria-modal="true"] is open (presence hidden, canvas hidden)', open.state?.presence === 'hidden' && open.kxCanvas?.visibility === 'hidden', data.awakeningOpen);
    await shot('after-09-awakening-open.png'); data.shots.push('after-09-awakening-open.png');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.awakening-stage'), undefined, { timeout: 10000, polling: 100 });
    await page.waitForTimeout(1000);
    const closed = await snap(page);
    check('closing the dialog restores the mascot (presence full, canvas visible)', closed.state?.presence === 'full' && closed.kxCanvas?.visibility === 'visible', { presence: closed.state?.presence, cv: closed.kxCanvas?.visibility });
    const sl = summarizeLogs(logs); data.homeLogs = sl;
    check('integration home flow: no console errors', sl.consoleErrorCount === 0, sl.consoleErrors);
    await ctx.close();
  }

  // ?splash=off bypass (fresh first-visit context)
  {
    const ctxOff = await newCtx(browser, { viewport: { width: 1440, height: 900 } });
    const pageOff = await ctxOff.newPage();
    const logsOff = []; attachLogs(pageOff, logsOff);
    const reqs = []; pageOff.on('request', (r) => reqs.push(r.url()));
    const shotOff = await makeShot(ctxOff, pageOff);
    for (const [label, url] of [['home', '/?splash=off'], ['build', '/build?splash=off'], ['providers', '/build/ai/providers?splash=off']]) {
      reqs.length = 0; logsOff.length = 0;
      await pageOff.goto(`${BASE_URL}${url}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
      await pageOff.waitForTimeout(3000);
      const x = await snap(pageOff);
      const vendorReq = reqs.filter((u) => u.includes('/vendor/knoux-identity/'));
      const bodyLen = await pageOff.evaluate(() => document.body.innerText.length);
      data[`splashOff_${label}`] = { url: x.url, hasHost: x.hasHost, scriptTag: x.scriptTag, identityGlobal: x.identityGlobal, booted: x.booted, complete: x.complete, vendorRequests: vendorReq.length, h1: x.h1, bodyLen, scrollW: x.scrollW, innerW: x.innerW };
      check(`?splash=off ${label}: no host, no script tag, no vendor request, no global, not booted`, x.hasHost === false && x.scriptTag === false && x.identityGlobal === 'undefined' && x.booted === null && vendorReq.length === 0 && x.complete === null, data[`splashOff_${label}`]);
      check(`?splash=off ${label}: page rendered`, bodyLen > 200, { bodyLen });
      await shotOff(`after-09-splash-off-${label}.png`); data.shots.push(`after-09-splash-off-${label}.png`);
    }
    await ctxOff.close();
  }

  // Returning visitor on /build + internal navigation
  {
    const ctxB = await newCtx(browser, { viewport: { width: 1440, height: 900 }, seen: true });
    const pageB = await ctxB.newPage();
    const logsB = []; attachLogs(pageB, logsB);
    const shotB = await makeShot(ctxB, pageB);
    await pageB.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await pageB.waitForFunction(() => window.__knouxIntro?.getState().state === 'home', undefined, { timeout: 180000, polling: 100 });
    await pageB.waitForTimeout(900);
    // real header link -> /build
    await pageB.locator('.site-header a[href="/build"]').first().click();
    await pageB.waitForURL((u) => new URL(u).pathname === '/build', { timeout: 90000 });
    await pageB.waitForTimeout(1800);
    const b = await snap(pageB);
    data.build = { presence: b.state?.presence, cv: b.kxCanvas?.visibility, dock: b.dock, hasHost: b.hasHost, brandPresent: b.brandPresent, replay: b.replayBtn };
    check('/build (returning): V3 host mounts, mascot hidden; MascotDock present and visible', b.hasHost === true && b.state?.presence === 'hidden' && b.kxCanvas?.visibility === 'hidden' && b.dock.present === true && b.dock.display !== 'none' && Boolean(b.dock.rect && b.dock.rect.w > 0), data.build);
    check('/build: header (brand/replay) absent as designed', b.brandPresent === false && b.replayBtn === null, { brandPresent: b.brandPresent, replay: b.replayBtn });
    await shotB('after-09-build-returning.png'); data.shots.push('after-09-build-returning.png');

    await pageB.goBack();
    await pageB.waitForURL((u) => new URL(u).pathname === '/', { timeout: 60000 });
    await pageB.waitForTimeout(1600);
    const hb = await snap(pageB);
    const cvb = hb.kxCanvas?.rect, keyb = hb.heroKey;
    check('history back to /: mascot re-targeted above hero K, presence full', hb.state?.presence === 'full' && hb.kxCanvas?.visibility === 'visible' && Boolean(keyb) && Math.abs((cvb.left + cvb.w / 2) - (keyb.left + keyb.w / 2)) <= 24, { presence: hb.state?.presence, cv: cvb, key: keyb });
    await shotB('after-09-nav-back-home.png'); data.shots.push('after-09-nav-back-home.png');

    await pageB.locator('.site-header a[href="/signal"]').first().click();
    await pageB.waitForURL((u) => new URL(u).pathname === '/signal', { timeout: 90000 });
    await pageB.waitForTimeout(1400);
    const c = await snap(pageB);
    check('client nav to /signal: no hero key -> V3 corner mascot visible, presence full', c.state?.presence === 'full' && c.heroKey === null && c.kxCanvas?.visibility === 'visible', { presence: c.state?.presence, heroKey: c.heroKey, cv: c.kxCanvas?.visibility });
    await pageB.locator('.brand').click();
    await pageB.waitForURL((u) => new URL(u).pathname === '/', { timeout: 90000 });
    await pageB.waitForTimeout(1600);
    const hc = await snap(pageB);
    const cvc = hc.kxCanvas?.rect, keyc = hc.heroKey;
    check('brand click back to /: header re-created and mascot re-targeted above hero K', hc.state?.presence === 'full' && Boolean(keyc) && Math.abs((cvc.left + cvc.w / 2) - (keyc.left + keyc.w / 2)) <= 24, { presence: hc.state?.presence, cv: cvc, key: keyc });
    await shotB('after-09-nav-home-again.png'); data.shots.push('after-09-nav-home-again.png');

    await pageB.locator('.site-header a[href="/build"]').first().click();
    await pageB.waitForURL((u) => new URL(u).pathname === '/build', { timeout: 90000 });
    await pageB.waitForTimeout(1800);
    const b2 = await snap(pageB);
    check('client nav / -> /build: presence hidden again, MascotDock present', b2.state?.presence === 'hidden' && b2.kxCanvas?.visibility === 'hidden' && b2.dock.present === true, { presence: b2.state?.presence, cv: b2.kxCanvas?.visibility, dock: b2.dock.present });
    const slB = summarizeLogs(logsB); data.buildLogs = slB;
    /* `src/app/build/layout.tsx` renders an inline <script> inside a client
       component; React logs this dev-only error on client navigation to /build
       even with `?splash=off` (reproduced in reverify/splash/_probe-console.mjs,
       no intro mounted). Anything else is a failure. */
    const knownPreexisting = /Encountered a script tag while rendering React component/;
    const unexpectedB = slB.consoleErrors.filter((e) => !knownPreexisting.test(e.text));
    data.preexistingBuildConsoleError = slB.consoleErrors.length - unexpectedB.length;
    check('/build + internal navigation: no console errors from the intro (pre-existing /build layout <script> dev warning excluded)', unexpectedB.length === 0, { unexpected: unexpectedB, preexisting: data.preexistingBuildConsoleError });
    await ctxB.close();
  }
  return { checks: list, data };
}

/* ------------------------------------------------------------------ runner */
const TESTS = {
  first: testFirst,
  return: testReturn,
  'fail-bundle': testFailBundle,
  'fail-webgl': testFailWebgl,
  keys: testKeys,
  responsive: testResponsive,
  reduced: testReduced,
  hidden: testHidden,
  integration: testIntegration,
};

await ensureDir(AFTER);
const args = process.argv.slice(2);
const names = args.length && args[0] !== 'all' ? args : Object.keys(TESTS);
const browser = await chromium.launch(LAUNCH);
const started = Date.now();
let failedTotal = 0;
{
  const envPage = await browser.newPage();
  const gpu = await envPage.evaluate(() => {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl') || c.getContext('webgl2');
    if (!gl) return { webgl: false };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return { webgl: true, renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR) };
  });
  await envPage.close();
  results._env = { ranAt: new Date().toISOString(), baseUrl: BASE_URL, launch: LAUNCH, gpu };
  await writeFile(RESULTS_PATH, JSON.stringify(results, null, 2));
  console.log('env:', JSON.stringify(results._env));
}
try {
  for (const name of names) {
    if (!TESTS[name]) { console.error('unknown test:', name); process.exitCode = 2; continue; }
    console.log(`\n=== ${name} ===`);
    const t = Date.now();
    activeChecks = [];
    try {
      const res = await TESTS[name](browser);
      const passed = res.checks.filter((c) => c.pass).length;
      failedTotal += res.checks.length - passed;
      results[name] = { ranAt: new Date().toISOString(), durationMs: Date.now() - t, passed, failed: res.checks.length - passed, checks: res.checks, data: res.data };
      console.log(`--- ${name}: ${passed}/${res.checks.length} passed (${Math.round((Date.now() - t) / 1000)}s)`);
    } catch (e) {
      failedTotal += 1;
      results[name] = { ranAt: new Date().toISOString(), durationMs: Date.now() - t, error: String((e && e.stack) || e), checks: activeChecks, data: results[name]?.data ?? {} };
      console.log(`--- ${name}: ERROR ${String((e && e.message) || e)}`);
    }
    await writeFile(RESULTS_PATH, JSON.stringify(results, null, 2));
  }
} finally {
  await browser.close();
}
console.log(`\nTOTAL failures: ${failedTotal} (${Math.round((Date.now() - started) / 1000)}s)`);
if (failedTotal > 0) process.exitCode = 1;
