import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TL, direct, createState } from './timeline.js';
import { createLedger, glowTexture } from './gfx.js';
import { createCharacter } from './character.js';
import { createBag } from './bag.js';
import { createEffects } from './effects.js';
import { createAudio } from './audio.js';
import { createUI, loadFonts, FONTS } from './ui.js';
import { clamp, bump, ease, mix } from './util.js';

export const DEFAULTS = Object.freeze({
  container: null, mascotTarget: null, mascot: true, reducedMotion: 'system', audioEnabled: true, volume: 0.5,
  captions: true, quality: 'auto', autoStart: true, persist: true, storageKey: 'knoux_seen', storage: null,
  firstVisitOnly: false,
  gateTimeout: 20000, safetyTimeout: 45000, zIndex: 2147483000, homeZIndex: 900,
  walkOnClick: false, idleKnock: true, hideMascotWhen: 'dialog[open],[aria-modal="true"]', inert: null, text: null,
  onReady: null, onStart: null, onComplete: null, onSkip: null, onStateChange: null, onError: null,
});

const QUALITY = {
  high: { dpr: 2, rt: 0.4, octaves: 5, dust: 700, sign: 3000, storm: 700, aa: true },
  medium: { dpr: 1.5, rt: 0.32, octaves: 4, dust: 450, sign: 2200, storm: 450, aa: true },
  low: { dpr: 1, rt: 0.24, octaves: 3, dust: 220, sign: 1200, storm: 240, aa: false },
};
function pickTier(q) {
  if (QUALITY[q]) return q;
  const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
  if (cores <= 2 || mem <= 2) return 'low';
  if (cores <= 4 || mem <= 4 || Math.min(screen.width, screen.height) < 500) return 'medium';
  return 'high';
}
const TYPING = 'input,textarea,select,[contenteditable]:not([contenteditable="false"])';

export async function createExperience(options = {}) {
  const o = { ...DEFAULTS, ...options };
  const emit = (name, data) => { try { o[name] && o[name](data); } catch (e) { console.error('[KNOuX] callback ' + name, e); } };
  if (typeof window === 'undefined' || typeof document === 'undefined') throw new Error('[KNOuX] browser only');
  if (!o.container) { o.container = document.body; }

  const storage = o.storage || {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  /* Owner 0.0.8: a "first run" is a visit whose film has not been completed.
     finish('finished') is the only place that writes knoux_seen, so this flips
     to false only once the film actually reached TL.end. */
  const isFirstRun = () => !!(o.firstVisitOnly && !(o.persist && storage.get(o.storageKey)));
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = o.reducedMotion === 'system' ? motionQuery.matches : !!o.reducedMotion;

  let ui = null, releaseFonts = null, renderer = null;
  const L = createLedger();
  const ac = new AbortController();
  const listen = (t, type, fn, extra) => t.addEventListener(type, fn, { signal: ac.signal, ...extra });

  let state = 'idle', destroyed = false, paused = false, quiet = false, muted = !o.audioEnabled;
  let audio = null, raf = 0, slowTimer = 0, gateTimer = 0, safetyTimer = 0, stillTimer = 0;
  let filmStart = 0, pausedAt = 0, filmT = 0, lastNow = performance.now(), introOpen = false, pausedByHidden = false;
  let presence = 'full', presenceOverride = null, lastPresenceCheck = 0, lastActivity = performance.now();
  let sparkSleep = 0, walking = 0, sparkAt = -1e9, knocked = false, knockAt = -1e9, restoreFocus = null, inerted = [];
  const pointer = { x: -999, y: -999, cx: -999, cy: -999, at: -1e9 };
  let W = 1, H = 1, ox = 0, oy = 0, camZ = 1, dpr = 1, frameCount = 0, slowFrames = 0;
  let targetEl = null, targetHandler = null;

  const api = {
    play, skip, replay, pause, resume, destroy, enterHome, start: () => play(),
    setMuted, setPresence, setMascotTarget,
    getState: () => ({ state, paused, muted, reducedMotion: reduced, quiet, time: filmT, presence, quality: tier, pausedByHidden }),
    debug: null,
  };

  function setState(s) { if (s === state) return; state = s; if (ui) ui.el.root.dataset.state = s; emit('onStateChange', s); }

  /* ---------- boot: any failure ends in a normal, usable site ---------- */
  let tier = pickTier(o.quality), q = QUALITY[tier];
  let scene, camera, character, bag, effects, hemi, sun, rim, envRT, glowTex, shadowSprite, shadowMat, sparkRib;
  const S = createState();
  async function boot() {
  try {
    releaseFonts = await loadFonts();
    ui = createUI(o.container, { zIndex: o.zIndex, homeZIndex: o.homeZIndex, text: o.text });
    renderer = new T.WebGLRenderer({ alpha: true, antialias: q.aa, powerPreference: 'high-performance' });
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.debug.checkShaderErrors = true;
    const canvas = renderer.domElement; canvas.setAttribute('aria-hidden', 'true'); canvas.className = 'kx-canvas';
    ui.el.slot.appendChild(canvas);
    listen(canvas, 'webglcontextlost', (e) => { e.preventDefault(); fail(new Error('WebGL context lost')); });

    scene = new T.Scene(); camera = new T.PerspectiveCamera(30, 1, 10, 40000);
    const pmrem = new T.PMREMGenerator(renderer), room = new RoomEnvironment();
    /* tint the studio: violet fill, one warm gold softbox */
    room.traverse((m) => { if (m.isMesh && m.material.emissive && m.material.emissiveIntensity > 1) m.material.emissive.setHex(m.position.x > 0 ? 0xffd9a0 : 0x9b7cff); });
    envRT = L.add(pmrem.fromScene(room, 0.04)); scene.environment = envRT.texture;
    room.dispose(); pmrem.dispose();

    glowTex = glowTexture(L);
    hemi = new T.HemisphereLight(0xcbb8ff, 0x150a30, 0.9);
    sun = new T.DirectionalLight(0xffe9c4, 1.6); sun.position.set(-1, 1.2, 1.5);
    rim = new T.PointLight(0x8b5cf6, 2, 0, 0); rim.position.set(260, 120, -60);
    scene.add(hemi, sun, rim);
    effects = createEffects(L, q, FONTS);
    character = createCharacter(L);
    const gold = L.add(new T.MeshPhysicalMaterial({ color: 0xe0a63c, metalness: 1, roughness: 0.3, clearcoat: 0.5 }));
    const obsidian = L.add(new T.MeshPhysicalMaterial({ color: 0x1b1038, metalness: 0.6, roughness: 0.34, clearcoat: 0.8 }));
    bag = createBag(L, glowTex, gold, obsidian, FONTS, q.storm);
    shadowMat = L.add(new T.SpriteMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: 0, depthWrite: false }));
    shadowSprite = new T.Sprite(shadowMat); shadowSprite.renderOrder = -1;
    scene.add(effects.background, shadowSprite, character.root, bag.root, effects.foreground);
    bind();
    resize();
    renderer.compile(scene, camera);
  } catch (e) {
    fail(e);
    return false;
  }
  return true;
  }


  /* ---------- geometry of the stage and the mascot's resting place ---------- */
  function resize() {
    if (!renderer || destroyed) return;
    const r = ui.el.stage.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width || innerWidth)); H = Math.max(1, Math.round(r.height || innerHeight)); ox = r.left; oy = r.top;
    camera.aspect = W / H; camZ = H / 2 / Math.tan(Math.PI / 12); camera.position.set(0, 0, camZ); camera.updateProjectionMatrix();
    dpr = Math.min(window.devicePixelRatio || 1, q.dpr);
    effects.resize(W, H, q.rt);
    setRegion(null);
    ui.el.root.style.setProperty('--kx-h', H + 'px'); ui.el.root.style.setProperty('--kx-w', W + 'px');
    if (introOpen) layoutSignature();
    if (state === 'still') renderStill();
    wakeLoop();
  }
  /* home mode renders only a small box around the mascot, not the whole screen */
  let region = '';
  function setRegion(box) {
    const c = renderer.domElement, x = box ? Math.round(box.x) : 0, y = box ? Math.round(box.y) : 0, w = box ? Math.ceil(box.w) : W, h = box ? Math.ceil(box.h) : H;
    const key = w + 'x' + h + '@' + dpr;
    if (key !== region) { region = key; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); c.style.width = w + 'px'; c.style.height = h + 'px'; }
    c.style.transform = `translate(${x}px,${y}px)`;
    if (box) camera.setViewOffset(W, H, x, y, w, h); else camera.clearViewOffset();
  }

  const spot = { x: 0, y: 0, s: 0.45, ky: 0, ok: false, custom: false };
  function homeSpot() {
    const r = targetEl && targetEl.isConnected ? targetEl.getBoundingClientRect() : null;
    if (r && r.width && r.height) {
      spot.s = clamp(0.45 * r.width / 110, 0.3, 0.7);
      spot.x = r.left - ox + r.width / 2; spot.y = r.top - oy - 2 - 76 * spot.s; spot.ky = r.top - oy + r.height / 2;
      spot.ok = r.bottom > 0 && r.top < innerHeight; spot.custom = true;
    } else {
      spot.s = clamp(Math.min(W, H) / 1500, 0.3, 0.5);
      spot.x = 100 * spot.s + 14; spot.y = H - 76 * spot.s - 14; spot.ky = spot.y; spot.ok = !targetEl; spot.custom = false;
    }
    return spot;
  }
  function setMascotTarget(el) {
    if (destroyed) return;
    if (targetEl && targetHandler) targetEl.removeEventListener('click', targetHandler);
    targetEl = typeof el === 'string' ? document.querySelector(el) : el || null;
    targetHandler = null;
    if (targetEl) {                                /* passive observer: never cancels the button's own action */
      targetHandler = () => { if (state !== 'home') return; sparkAt = performance.now(); if (o.walkOnClick && !reduced) walking = 1.8; if (audio && !muted) { audio.resume(); audio.spark(clamp((spot.x / W - 0.5) * 1.6, -1, 1)); clearTimeout(sparkSleep); sparkSleep = setTimeout(() => { if (audio && state === 'home') audio.suspend(); }, 2000); } wakeLoop(); };
      targetEl.addEventListener('click', targetHandler);
    }
    wakeLoop();
  }

  /* ---------- input ---------- */
  function bind() {
    setMascotTarget(o.mascotTarget);
    listen(window, 'resize', resize);
    listen(window, 'pointermove', (e) => {
      pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.x = e.clientX - ox; pointer.y = e.clientY - oy; pointer.at = lastActivity = performance.now();
      if (state === 'home') wakeLoop();
    }, { passive: true });
    listen(window, 'scroll', () => { if (state === 'home') wakeLoop(); }, { passive: true, capture: true });
    listen(document, 'visibilitychange', () => {
      if (document.hidden) { if ((state === 'film') && !paused) { pausedByHidden = true; pause(); } cancelAnimationFrame(raf); raf = 0; clearTimeout(slowTimer); }
      else { if (pausedByHidden) { pausedByHidden = false; resume(); } lastNow = performance.now(); wakeLoop(); }
    });
    listen(motionQuery, 'change', (e) => {
      if (o.reducedMotion !== 'system') return; reduced = e.matches;
      if (state === 'film') enterStill(); else if (state === 'gate') showGate(); else wakeLoop();
    });
    const { el } = ui;
    listen(el.enter, 'click', (e) => { e.stopPropagation(); reduced ? (state === 'still' ? finish('reduced') : enterStill()) : beginFilm(false); });
    listen(el.quiet, 'click', (e) => { e.stopPropagation(); reduced ? finish('reduced') : beginFilm(true); });
    listen(el.backstop, 'click', () => { if (state === 'gate' && !reduced) beginFilm(false); });
    listen(el.skip, 'click', () => skip());
    listen(el.mute, 'click', () => setMuted(!muted));
    listen(el.pause, 'click', () => (paused ? resume() : pause()));
    listen(el.root, 'wheel', (e) => { if (introOpen) e.preventDefault(); }, { passive: false });
    listen(el.root, 'touchmove', (e) => { if (introOpen) e.preventDefault(); }, { passive: false });
    /* autoplay policy: if the browser held the audio back, the first gesture inside the intro re-syncs it */
    const resync = () => { if (state === 'film' && !paused && !muted && audio && !audio.closed && !audio.running) { audio.stop(); audio.resume(); audio.schedule(filmT); } };
    listen(el.root, 'pointerdown', resync); listen(el.root, 'keydown', resync);
    /* keys are only read while focus is inside the intro; the host's shortcuts are never touched */
    listen(el.root, 'keydown', (e) => {
      if (!introOpen) return;
      if (e.key === 'Tab') {
        const items = [el.enter, el.quiet, el.mute, el.pause, el.skip].filter((b) => b.offsetParent !== null);
        if (!items.length) return;
        const i = items.indexOf(ui.el.shadow.activeElement), n = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length;
        e.preventDefault(); items[n].focus(); return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!isFirstRun()) skip(); }
      else if (e.code === 'KeyK' && state === 'gate') { e.preventDefault(); e.stopPropagation(); reduced ? enterStill() : beginFilm(false); }
      else if (e.code === 'KeyM') { e.preventDefault(); e.stopPropagation(); setMuted(!muted); }
      else if (e.code === 'KeyP' && state === 'film') { e.preventDefault(); e.stopPropagation(); paused ? resume() : pause(); }
    });
  }

  /* ---------- intro open/close ---------- */
  function openIntro() {
    if (introOpen) return; introOpen = true;
    restoreFocus = document.activeElement;
    ui.el.root.classList.add('kx-open');
    ui.el.stage.setAttribute('role', 'dialog'); ui.el.stage.setAttribute('aria-modal', 'true'); ui.el.stage.setAttribute('aria-label', ui.text.dialog);
    inerted = [...(o.inert || [])].filter((e) => e && !e.inert && !e.contains(ui.el.host));
    inerted.forEach((e) => { e.inert = true; });
    setRegion(null);
  }
  function closeIntro() {
    if (!introOpen) return; introOpen = false;
    const had = document.activeElement === ui.el.host;
    ui.el.root.classList.remove('kx-open');
    ['role', 'aria-modal', 'aria-label'].forEach((a) => ui.el.stage.removeAttribute(a));
    inerted.forEach((e) => { e.inert = false; }); inerted = [];
    if (had && restoreFocus && restoreFocus !== document.body && restoreFocus.isConnected) restoreFocus.focus({ preventScroll: true });
    else if (had) { const a = ui.el.shadow.activeElement; if (a) a.blur(); }
  }
  function clearTimers() { clearTimeout(gateTimer); clearTimeout(safetyTimer); clearTimeout(stillTimer); }
  function paintDOM(s) {
    const { el } = ui, st = (n, v) => { if (n.__kx !== v) { n.__kx = v; n.style.opacity = v; } };
    const r = (v) => Math.round(clamp(v) * 100) / 100;
    st(el.name, r(s.name)); st(el.tag, r(s.tag));
    el.name.style.transform = `translateY(${(1 - s.name) * 10}px)`;
    st(el.rain, r(s.rain * 0.32)); st(el.grain, r(s.chrome * 0.07)); st(el.vig, r(s.chrome)); st(el.barTop, r(s.chrome * 3 - 2)); st(el.barBottom, r(s.chrome * 3 - 2));
    st(el.whisper, r(o.captions ? s.whisperA : 0));
    if (s.whisper && el.whisper.textContent !== s.whisper) el.whisper.textContent = s.whisper;
    el.stage.style.setProperty('--kx-site', s.portal > 0 ? 'transparent' : '#000');
  }
  function layoutSignature() {
    const fs = parseFloat(getComputedStyle(ui.el.name).fontSize) || 100;
    const prev = ui.el.name.style.transform; ui.el.name.style.transform = 'none';
    const v = { W, H, px: W / 2, py: H / 2 };
    const tmp = direct(TL.name + 0.1, v, homeSpot(), quiet, createState());
    effects.setSignature(tmp, ui.wordmarkTargets(fs));
    ui.el.name.style.transform = prev;
  }

  function showGate() {
    clearTimers(); stopSound(); openIntro(); setState('gate'); paused = false; filmT = 0;
    const { el } = ui;
    el.gate.hidden = false; el.gate.classList.remove('kx-still'); el.pause.hidden = true; el.mute.hidden = reduced || !o.audioEnabled; el.skip.hidden = false;
    el.hint.textContent = reduced ? ui.text.hintStill : ui.text.hint;
    el.enter.textContent = reduced ? ui.text.enterStill : ui.text.enter;
    el.quiet.hidden = reduced; el.note.hidden = reduced;
    el.whisper.textContent = ''; character.reset();
    paintDOM(Object.assign(createState(), { chrome: 1 }));
    el.enter.focus({ preventScroll: true });
    if (o.gateTimeout > 0) gateTimer = setTimeout(() => finish('timeout'), o.gateTimeout);
    wakeLoop();
  }
  function startSound(offset) {
    if (!o.audioEnabled || muted || quiet) return;
    try {
      if (!audio || audio.closed) audio = createAudio({ volume: o.volume });
      audio.setMuted(false); audio.resume(); audio.schedule(offset);
    } catch (e) { audio = null; emit('onError', { stage: 'audio', error: e }); }
  }
  function stopSound() { if (audio) { try { audio.stop(); } catch (e) { /* ignore */ } } }
  function setMuted(m) {
    if (destroyed || !ui) return;
    m = !!m; if (!o.audioEnabled) m = true;
    const was = muted; muted = m;
    ui.el.mute.textContent = m ? ui.text.unmute : ui.text.mute; ui.el.mute.setAttribute('aria-pressed', String(m));
    if (audio && !audio.closed) audio.setMuted(m);
    else if (was && !m && state === 'film') startSound(filmT);
  }

  function beginFilm(q_) {
    if (destroyed || (state !== 'gate' && state !== 'home' && state !== 'idle' && state !== 'still')) return;
    const firstRun = isFirstRun();
    clearTimers(); quiet = !!q_; openIntro();
    const { el } = ui;
    el.gate.hidden = true; el.gate.classList.remove('kx-still');
    el.pause.hidden = false; el.skip.hidden = firstRun; el.mute.hidden = quiet || !o.audioEnabled;
    el.pause.textContent = ui.text.pause; el.pause.setAttribute('aria-pressed', 'false');
    paused = false; pausedByHidden = false; filmT = 0; walking = 0; character.reset(); setState('film');
    layoutSignature(); stopSound(); startSound(0);
    filmStart = lastNow = performance.now(); if (!firstRun) armSafety();
    /* First visit: the skip control does not exist, so focus rests on the pause
       control (the film can be paused, never abandoned before TL.end). Returning
       replays keep the original skip focus. */
    (firstRun ? el.pause : el.skip).focus({ preventScroll: true });
    emit('onStart', { quiet });
    wakeLoop();
  }
  const armSafety = () => { clearTimeout(safetyTimer); if (o.safetyTimeout > 0) safetyTimer = setTimeout(() => finish('timeout'), Math.max(o.safetyTimeout - filmT * 1000, 4000)); };

  /* reduced motion: one composed still frame, no film, no loop, no flashes */
  function renderStill() {
    const v = { W, H, px: W / 2, py: H / 2 }, s = createState(), k = Math.min(H / 600, W / 440);
    direct(TL.homeStart - 0.2, v, homeSpot(), true, s);
    s.formA = 0; s.rain = 0; s.flash = 0; s.boltA = 0; s.signal = 0; s.energy = 0.6; s.floor = 0.7; s.lit = 1; s.bag.see = false;
    s.sigilY = H * 0.43; s.sigilR = Math.min(s.sigilR, H * 0.11);
    /* the mascot fits between the sigil and the enter button */
    const top = s.sigilY + s.sigilR + 10, bottom = ui.el.enter.getBoundingClientRect().top - oy - 10;
    const ms = Math.max(0.12, Math.min(k * 0.8, (bottom - top) / 250));
    Object.assign(s.char, { see: true, full: true, x: W / 2, y: bottom - 76 * ms, s: ms, open: 1, happy: 0, gazeX: 0, gazeY: 0 });
    draw(s, v, 0, 0, true); paintDOM(s);
  }
  function enterStill() {
    clearTimers(); stopSound(); openIntro(); setState('still'); quiet = true; paused = false;
    const { el } = ui;
    el.gate.hidden = false; el.gate.classList.add('kx-still'); el.pause.hidden = true; el.mute.hidden = true; el.quiet.hidden = true; el.note.hidden = true;
    el.skip.hidden = isFirstRun();
    el.enter.textContent = ui.text.enterStill; el.hint.textContent = '';
    el.whisper.textContent = ''; renderStill(); el.enter.focus({ preventScroll: true });
    if (o.gateTimeout > 0) stillTimer = setTimeout(() => finish('reduced'), o.gateTimeout);
    emit('onStart', { quiet: true, reducedMotion: true });
  }

  /* the single way out of the intro */
  function finish(reason) {
    if (destroyed || state === 'home') return;
    clearTimers();
    if (audio) { if (reason === 'finished') { const a = audio; setTimeout(() => { if (audio === a && state === 'home') a.suspend(); }, 2500); } else stopSound(); }
    paused = false; pausedByHidden = false; walking = 0; knocked = false; lastActivity = performance.now();
    const { el } = ui;
    el.gate.hidden = true; el.gate.classList.remove('kx-still'); el.whisper.textContent = '';
    paintDOM(Object.assign(createState(), { chrome: 0, portal: 1 }));
    closeIntro(); setState('home'); character.reset(); region = '';
    /* Owner 0.0.8: the visit is only marked complete when the film actually
       reached TL.end. Skips, timeouts, host exits, fallbacks and reduced-motion
       exits never write knoux_seen. */
    if (o.persist && reason === 'finished') storage.set(o.storageKey, '1');
    emit('onComplete', { reason });
    wakeLoop();
  }

  /* ---------- public lifecycle ---------- */
  function play() { if (destroyed || !renderer) return; if (paused) return resume(); if (state === 'film') return; reduced ? enterStill() : beginFilm(false); }
  function skip() { if (destroyed || !renderer || state === 'home') return; const at = filmT; stopSound(); emit('onSkip', { at }); finish('skipped'); }
  function replay(opts = {}) { if (destroyed || !renderer) return; if (state !== 'home') { stopSound(); setState('idle'); } reduced ? enterStill() : beginFilm(!!opts.quiet); }
  function enterHome() { if (!destroyed && renderer) finish('host'); }
  function pause() {
    if (destroyed || paused || (state !== 'film' && state !== 'home')) return;
    paused = true; pausedAt = performance.now(); clearTimeout(safetyTimer);
    if (audio) audio.suspend();
    if (state === 'film') { ui.el.pause.textContent = ui.text.resume; ui.el.pause.setAttribute('aria-pressed', 'true'); }
    cancelAnimationFrame(raf); raf = 0; clearTimeout(slowTimer);
  }
  function resume() {
    if (destroyed || !paused) return;
    paused = false; const d = performance.now() - pausedAt; filmStart += d; lastNow = performance.now();
    if (state === 'film') { if (audio) audio.resume(); if (!isFirstRun()) armSafety(); ui.el.pause.textContent = ui.text.pause; ui.el.pause.setAttribute('aria-pressed', 'false'); }
    wakeLoop();
  }
  function setPresence(p) { presenceOverride = p === 'auto' ? null : p; lastPresenceCheck = 0; wakeLoop(); }

  /* ---------- drawing ---------- */
  const view = { W: 1, H: 1, px: 0, py: 0 };
  function draw(s, v, dt, time, calm) {
    camera.position.set((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake, camZ * (1 - s.zoom));
    scene.environmentIntensity = 0.62 * s.lit;
    hemi.intensity = 0.95 * s.lit; sun.intensity = 1.7 * s.lit; rim.intensity = 2.2 * s.lit + 3 * s.flash;
    character.apply(s.char, v.W, v.H, dt, time, calm);
    bag.apply(s.bag, v.W, v.H, time, dpr);
    const c = s.char, ground = state === 'still' ? c.y + 76 * c.s : v.H * 0.56 + 76 * Math.min(v.H / 600, v.W / 440);
    shadowSprite.visible = c.see && c.full && s.portal === 0;
    if (shadowSprite.visible) { shadowSprite.position.set(c.x - v.W / 2, v.H / 2 - (c.y + 76 * c.s), -30); shadowSprite.scale.set(190 * c.s, 34 * c.s, 1); shadowMat.opacity = 0.75; }
    const fu = effects.floor.uniforms, k = Math.min(v.H / 600, v.W / 440);
    fu.uY.value = ground; fu.uScale.value = k; fu.uTime.value = calm ? 0 : time; fu.uAmt.value = s.floor; fu.uFlash.value = s.boltA; fu.uRed.value = c.red;
    fu.uX.value = c.x; fu.uEye.value = c.see && s.portal === 0 && c.y < ground ? 0.5 * Math.min(1, c.open) * (s.dark) : 0; fu.uBoltX.value = s.boltX;
    fu.uBagX.value = s.bag.x; fu.uLeak.value = s.bag.see && s.portal === 0 ? s.bag.leak : 0;
    for (let i = 0; i < 3; i++) {
      const at = i === 0 ? TL.s1 : i === 1 ? TL.s2 : TL.s3, x = i === 0 ? 0.2 : i === 1 ? 0.78 : 0.5;
      fu.uRip.value[i].set(x * v.W, ground + (i - 1) * 16 * k, calm || time < at || time > at + 2.4 || state !== 'film' ? -1 : time - at);
    }
    effects.update(renderer, s, v, time, dpr, camZ, calm);
    renderer.render(scene, camera);
  }

  function filmFrame(now, dt) {
    filmT = Math.max(0, (now - filmStart) / 1000);
    if (filmT >= TL.end) { finish('finished'); return; }
    view.W = W; view.H = H;
    view.px = pointer.x > -900 ? pointer.x : W / 2; view.py = pointer.y > -900 ? pointer.y : H / 2;
    direct(filmT, view, homeSpot(), quiet, S);
    draw(S, view, dt, filmT, false);
    paintDOM(S);
  }

  function gateFrame(now) {
    const t = now / 1000, s = createState.cached || (createState.cached = createState());
    s.dark = 1; s.chrome = 1; s.signal = reduced ? 0 : 1; s.energy = 0.3; s.lit = 0; s.floor = 0; s.char.see = false; s.bag.see = false; s.sigilA = 0; s.formA = 0; s.portal = 0;
    view.W = W; view.H = H; view.px = pointer.x; view.py = pointer.y;
    draw(s, view, 0, t, reduced);
  }

  /* ---------- the living mascot ---------- */
  const H_ = createState();
  let homeTime = 0, lastDraw = 0, tilt = 0, peek = 0;
  function checkPresence(now) {
    if (now - lastPresenceCheck < 300) return; lastPresenceCheck = now;
    let p = 'full';
    if (o.hideMascotWhen && document.querySelector(o.hideMascotWhen)) p = 'hidden';
    else if (document.activeElement && document.activeElement.matches && document.activeElement.matches(TYPING)) p = 'calm';
    presence = presenceOverride || p;
  }
  function homeFrame(now) {
    checkPresence(now);
    const h = homeSpot(), show = o.mascot && h.ok && presence !== 'hidden';
    renderer.domElement.style.visibility = show ? 'visible' : 'hidden';
    if (!show) return 'slow';
    const idle = (now - lastActivity) / 1000, doze = idle > 40, calmer = presence === 'calm';
    const hop = now - knockAt < 1200, react = now - sparkAt < 1400;
    const interval = reduced ? 250 : hop || react || walking > 0 || now - pointer.at < 1500 ? 0 : doze || calmer ? 100 : 30;
    if (now - lastDraw < interval) return 'ok';
    const dt = Math.min(0.1, (now - lastDraw) / 1000 || 0.016); lastDraw = now; homeTime += dt;
    const s = H_, c = s.char, m = h.s;
    s.dark = 0; s.chrome = 0; s.portal = 0; s.lit = 1; s.floor = 0; s.formA = 0; s.sigilA = 0; s.boltA = 0; s.flash = 0; s.shake = 0; s.zoom = 0; s.bag.see = false;
    walking = Math.max(0, walking - dt);
    if (o.idleKnock && !knocked && idle > 25 && !reduced && !calmer) { knocked = true; knockAt = now; }
    const dx = pointer.x - h.x, dy = pointer.y - (h.y - 78 * m), dist = Math.hypot(dx, dy), near = !reduced && !calmer && dist < 240 && now - pointer.at < 6000;
    const hover = near && dist < 80;
    peek = mix(peek, near ? 1 - dist / 240 : 0, 1 - Math.exp(-dt * 5));
    tilt = mix(tilt, hover ? (dx > 0 ? -0.2 : 0.2) : 0, 1 - Math.exp(-dt * 6));
    const t = homeTime;
    /* idle repertoire: look around, stretch, a small shuffle, a sideways tilt */
    const cyc = t % 23, look = reduced || calmer || near || doze ? 0 : bump(cyc, 6, 0.7) - bump(cyc, 8.4, 0.6);
    const stretch = reduced || calmer || doze ? 0 : bump(cyc, 15, 0.55), wonder = reduced || calmer || doze ? 0 : bump(cyc, 20, 0.6);
    const track = reduced || calmer ? 0 : now - pointer.at < 8000 ? 1 : 0;
    const gx = clamp(dx / (W * 0.4), -1, 1) * track, gy = clamp(dy / (H * 0.4), -1, 1) * track;
    const walkP = walking / 1.8;
    c.see = c.full = true; c.s = m; c.red = 0;
    c.x = h.x + (walking > 0 ? Math.sin(walkP * Math.PI * 2) * m * 110 : 0);
    const jump = reduced ? 0 : bump((now - knockAt) / 1000, 0.25, 0.13) + bump((now - sparkAt) / 1000, 0.2, 0.11);
    c.y = h.y - jump * 34 * m - (walking > 0 ? Math.abs(Math.sin(walking * 11)) * 8 * m : 0);
    c.walk = walking > 0 ? walking * 11 : 0;
    c.ry = gx * 0.42 + look * 0.45; c.rx = gy * 0.2 + (doze ? 0.24 : 0) + peek * 0.06; c.rz = tilt + wonder * 0.14 + (doze ? 0.08 : 0);
    c.gazeX = gx + look; c.gazeY = gy + (doze ? 0.6 : 0); c.lean = near ? clamp(dx / 240, -1, 1) * -0.07 * peek : 0;
    c.armL = -stretch * 2.2; c.armR = stretch * 2.2;
    c.squash = doze ? 0.35 + Math.sin(t * 1.1) * 0.15 : -stretch * 0.5 + bump((now - sparkAt) / 1000, 0.42, 0.1) * 0.8;
    c.happy = react ? ease((now - sparkAt) / 200) * (1 - ease((now - sparkAt - 900) / 400)) : stretch > 0.4 ? 1 : 0;
    c.open = doze ? 0.18 : calmer ? 0.55 : 1 + peek * 0.18;
    c.squint = 0;
    if (!reduced) c.open *= 1 - 0.96 * (bump(t % 4.3, 4, 0.08) + bump(t % 11.7, 11, 0.07) + bump(t % 11.7, 11.25, 0.06));
    const bw = 470 * m, bh = 360 * m;
    setRegion({ x: h.x - bw / 2, y: h.y - 235 * m, w: bw, h: bh });
    renderer.domElement.style.opacity = calmer ? '0.5' : '1';
    view.W = W; view.H = H;
    camera.position.set(0, 0, camZ);
    scene.environmentIntensity = 0.62; hemi.intensity = 0.95; sun.intensity = 1.7; rim.intensity = 2.2;
    effects.background.visible = false; effects.foreground.visible = react && !reduced;
    if (effects.foreground.visible) sparkArc(c, m, (now - sparkAt) / 1000);
    character.apply(c, W, H, reduced ? 0 : dt, t, reduced);
    bag.apply(s.bag, W, H, t, dpr);
    shadowSprite.visible = true; shadowSprite.position.set(c.x - W / 2, H / 2 - (h.y + 74 * m), -30); shadowSprite.scale.set(170 * m, 24 * m, 1); shadowMat.opacity = 0.45;
    renderer.render(scene, camera);
    return 'ok';
  }
  /* a static-electricity arc leaping between the crown tips: the mascot's "hello" */
  function sparkArc(c, m, age) {
    effects.dust.pts.visible = false; effects.sign.pts.visible = false;
    effects.foreground.children.forEach((ch) => { ch.visible = ch === effects.bolt.mesh; });
    const r = effects.bolt, x = c.x - W / 2, y = H / 2 - c.y + 78 * m, n = Math.floor(performance.now() / 50);
    r.begin();
    let px = x - 66 * m, py = y + 72 * m;
    for (let i = 1; i <= 8; i++) {
      const q = i / 8, nx = x + (-66 + 132 * q) * m, ny = y + (72 + Math.sin(q * Math.PI) * 52 + (i < 8 ? (Math.sin(n * 13.7 + i * 9.1) * 16) : 0)) * m;
      r.seg(px, py, nx, ny, 0, 7 * m, 7 * m, 0, 0, 1); px = nx; py = ny;
    }
    r.end(); r.u.uAlpha.value = Math.max(0, 1 - age / 0.7); r.mesh.visible = age < 0.7;
  }
  function restoreScene() { effects.background.visible = true; effects.foreground.visible = true; effects.foreground.children.forEach((ch) => { ch.visible = true; }); renderer.domElement.style.visibility = 'visible'; renderer.domElement.style.opacity = '1'; }

  /* ---------- loop ---------- */
  function wakeLoop() { if (!destroyed && renderer && !raf && !paused && !document.hidden && state !== 'idle') { clearTimeout(slowTimer); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; if (destroyed || paused) return;
    now = performance.now();
    const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
    try {
      let next = 'ok';
      if (state === 'home') next = homeFrame(now);
      else {
        restoreScene();
        if (state === 'film') { filmFrame(now, dt); governor(dt); }
        else if (state === 'gate') { gateFrame(now); if (reduced) next = 'stop'; }
        else next = 'stop';
      }
      frameCount++;
      if (next === 'slow') { slowTimer = setTimeout(wakeLoop, 400); return; }
      if (next === 'stop') return;
      if (!raf && !paused && !destroyed) raf = requestAnimationFrame(frame);
    } catch (e) { fail(e); }
  }
  /* step quality down if the device cannot hold the frame rate */
  function governor(dt) {
    if (o.quality !== 'auto' || filmT < 1.5) return;
    slowFrames = dt > 0.028 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
    if (slowFrames > 50 && tier !== 'low') {
      slowFrames = 0; tier = tier === 'high' ? 'medium' : 'low';
      q = { ...QUALITY[tier], octaves: q.octaves, dust: q.dust, sign: q.sign, storm: q.storm };
      resize();
    }
  }

  /* ---------- teardown ---------- */
  function teardown() {
    cancelAnimationFrame(raf); raf = 0; clearTimeout(slowTimer); clearTimeout(sparkSleep); clearTimers();
    ac.abort();
    if (targetEl && targetHandler) targetEl.removeEventListener('click', targetHandler);
    targetEl = targetHandler = null;
    if (ui) closeIntro();
    if (audio) { audio.close(); }
    L.dispose();
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); renderer = null; }
    if (ui) { ui.remove(); ui = null; }
    if (releaseFonts) { releaseFonts(); releaseFonts = null; }
  }
  function destroy() { if (destroyed) return; destroyed = true; teardown(); state = 'destroyed'; emit('onStateChange', 'destroyed'); }
  function fail(error) {
    if (destroyed) return;
    console.warn('[KNOuX] intro disabled, continuing without it:', error && error.message ? error.message : error);
    const wasIntro = state !== 'home';
    destroyed = true;
    try { teardown(); } catch (e) { console.warn(e); }
    state = 'failed';
    emit('onStateChange', 'failed');
    emit('onError', { stage: 'render', error });
    if (wasIntro) emit('onComplete', { reason: 'fallback' });
  }

  /* test/preview hook: freeze the film at time t (silent) */
  api.debug = {
    seek(t, { soft = false } = {}) {
      if (!renderer) return;
      if (state !== 'film') { reduced = false; beginFilm(true); }
      paused = true; cancelAnimationFrame(raf); raf = 0; clearTimeout(safetyTimer); stopSound(); quiet = soft; restoreScene(); character.reset(); layoutSignature();
      view.W = W; view.H = H; view.px = pointer.x > -900 ? pointer.x : W / 2; view.py = pointer.y > -900 ? pointer.y : H * 0.55;
      for (let i = 14; i >= 0; i--) { const tt = Math.max(0, t - i / 60); direct(tt, view, homeSpot(), soft, S); draw(S, view, 1 / 60, tt, false); }
      paintDOM(S); filmT = t; pausedAt = performance.now(); filmStart = pausedAt - t * 1000;
    },
    stats: () => (renderer ? { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs.length, frames: frameCount, ledger: L.size, audioSources: audio ? audio.activeSources : 0, canvas: [renderer.domElement.width, renderer.domElement.height], tier } : { ledger: L.size, frames: frameCount }),
    timeline: TL,
  };

  /* ---------- go ---------- */
  if (!(await boot())) return api;
  setMuted(muted);
  emit('onReady', api);
  if (o.autoStart) {
    if (o.firstVisitOnly) {
      /* Owner 0.0.8: returning visitor -> Home at once; first visit -> the film
         starts by itself (no gate, no "start film", no skip). Reduced motion
         keeps the single still tableau with its enter button. */
      if (o.persist && storage.get(o.storageKey)) finish('seen');
      else if (reduced) enterStill();
      else beginFilm(false);
    } else if (o.persist && storage.get(o.storageKey)) finish('seen');
    else showGate();
  }
  return api;
}
