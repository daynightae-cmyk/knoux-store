/* The film as a pure function of time. No DOM, no Three.js, no allocation per frame.
   All positions are CSS pixels (x right, y down) inside the experience viewport. */
import { clamp, ease, easeOutBack, mix, bump } from './util.js';

export const TL = Object.freeze({
  eyesOn: 0.9, eyesOff: 4.4,
  s1: 7.0, s2: 9.6, s3: 12.6,
  setDown: 14.4, knock: Object.freeze([15.3, 15.7, 16.1]), thud: 17.5, look: 17.7,
  heartStop: 19.0, eyesGone: 19.6,
  shock: 20.2, shockEnd: 20.95,
  unlock: 21.15, open: 21.95, pull: 23.0, slam: 24.15,
  kLight: 24.7, stroke: Object.freeze([24.85, 25.22, 25.59]), name: 26.1, tag: 27.3,
  homeStart: 29.2, end: 31.4,
});

const KEYS = [[5.9, 0.08, 0.2], [TL.s1, 0.2, 0.28], [TL.s2, 0.78, 0.55], [TL.s3, 0.5, 1]];
export function pathAt(t, out) {
  let i = 1;
  if (t <= KEYS[0][0]) { out.fx = KEYS[0][1]; out.f = KEYS[0][2]; return out; }
  for (; i < KEYS.length; i++) {
    const a = KEYS[i - 1], b = KEYS[i];
    if (t <= b[0]) { const p = (t - a[0]) / (b[0] - a[0]); out.fx = mix(a[1], b[1], p); out.f = mix(a[2], b[2], p); return out; }
  }
  out.fx = 0.5; out.f = 1; return out;
}
export const STEPS = [5.9, 7.45, 7.9, 8.35, 8.8, 9.2, 10.05, 10.45, 10.8, 11.1, 11.38, 11.62, 11.84, 12.04, 12.22, 12.38]
  .map((t, i, a) => {
    const p = pathAt(t, {});
    return { t, v: 0.16 + 0.84 * i / (a.length - 1), far: Math.max(0, 0.95 - i * 0.065), pan: clamp((p.fx - 0.5) * 1.8, -1, 1) };
  });
const APPARITIONS = [[8.5, 8.8], [11.0, 11.35], [11.85, 12.15]];
export const CAPTIONS = [[2.3, 4.1, 'أراك.'], [16.4, 18.5, 'لا تفتحها.']];
/* natural + dramatic blinks: [time, width] */
const BLINKS = [[2.9, 0.07], [3.18, 0.06], [13.6, 0.07], [18.6, 0.09], [28.4, 0.08]];

export function createState() {
  return {
    char: { x: 0, y: 0, s: 1, see: false, full: false, rx: 0, ry: 0, rz: 0, open: 1, squint: 0, happy: 0, red: 0,
      gazeX: 0, gazeY: 0, armL: 0, armR: 0, walk: 0, squash: 0, lean: 0 },
    bag: { see: false, x: 0, y: 0, s: 1, rz: 0, bolts: 0, seal: 0, lid: 0, leak: 0, face: 0, storm: 0 },
    lit: 0, flash: 0, flashX: 0.5, flashY: 0.3, dark: 1, floor: 0, signal: 0, energy: 0, rain: 0,
    boltA: 0, boltX: 0, boltY: 0, boltSeed: 0,
    sigil: 0, sigilA: 0, sigilX: 0, sigilY: 0, sigilR: 100,
    form: 0, formA: 0, name: 0, tag: 0, whisper: '', whisperA: 0, portal: 0, chrome: 1,
    shake: 0, zoom: 0, red: 0,
  };
}

const P = { fx: 0.5, f: 1 };
/**
 * @param t    seconds since start
 * @param v    viewport {W,H,px,py (pointer)}
 * @param home mascot resting pose {x,y,s,ky}
 * @param soft quiet mode: no full-screen jump scare, weak flashes, no shake
 */
export function direct(t, v, home, soft, S) {
  const { W, H } = v;
  const s = Math.min(H / 600, W / 440), by = H * 0.56, cx = W / 2, fl = by + 76 * s;
  const c = S.char, b = S.bag;
  const F = Math.max(bump(t, TL.s1 + 0.08, 0.14), bump(t, TL.s2 + 0.08, 0.16), bump(t, TL.s3 + 0.1, 0.2));
  const K = Math.max(bump(t, TL.knock[0] + 0.05, 0.08), bump(t, TL.knock[1] + 0.05, 0.08), bump(t, TL.knock[2] + 0.05, 0.08));
  const th = bump(t, TL.thud + 0.08, 0.14), sl = bump(t, TL.slam + 0.05, 0.12), nm = bump(t, TL.name + 0.1, 0.22);
  const shocking = t >= TL.shock && t < TL.shockEnd;

  c.x = cx; c.y = by; c.s = s; c.see = false; c.full = false; c.rx = c.ry = c.rz = 0; c.open = 1; c.squint = 0; c.happy = 0; c.red = 0;
  c.gazeX = c.gazeY = 0; c.armL = c.armR = 0; c.walk = 0; c.squash = 0; c.lean = 0;
  b.see = false; b.x = cx; b.y = by; b.s = s; b.rz = 0; b.bolts = 0; b.seal = 0; b.lid = 0; b.leak = 0; b.face = 0; b.storm = 0;
  S.lit = 0; S.portal = 0; S.chrome = 1; S.red = 0; S.boltA = 0;

  if (t >= TL.eyesOn && t < TL.eyesOff) {
    /* THE SIGNAL -> a pair of eyes finds the viewer */
    c.see = true;
    c.s = s * (0.4 + 0.3 * ease((t - 1) / 3.4)); c.y = H * 0.5 + 78 * c.s; c.x = cx + (v.px - cx) * 0.03;
    c.open = ease((t - TL.eyesOn) / 0.5) * (1 - 0.45 * bump(t, 2.0, 0.3));
    c.gazeX = -bump(t, 1.75, 0.22) + bump(t, 2.45, 0.22) + clamp((v.px - cx) / W * 2, -1, 1) * ease((t - 3) / 0.5);
    c.gazeY = clamp((v.py - H * 0.5) / H * 2, -1, 1) * ease((t - 3) / 0.5);
  } else if (t >= 5.9 && t < TL.s3) {
    pathAt(t, P);
    c.x = P.fx * W; c.s = s * P.f; c.y = by - (1 - P.f) * H * 0.05 + 78 * c.s - 78 * c.s;
    c.full = F > 0.06;
    c.see = c.full || APPARITIONS.some((a) => t >= a[0] && t < a[1]);
    S.lit = F; c.squint = 0.25; c.walk = t * 9; c.gazeX = P.fx < 0.5 ? 0.5 : -0.5;
  } else if (t >= TL.s3 && t < TL.eyesGone) {
    /* THE AWAKENING: stands, weighs the bag, sets it down, glances at it, then at you */
    c.see = c.full = b.see = true;
    S.lit = Math.max(F, 0.26);
    const d = ease((t - TL.setDown) / 0.6), look = ease((t - TL.look) / 0.9);
    const settle = t < 13.6 ? bump(t, 12.85, 0.16) : 0;
    c.squash = settle * 0.6 + bump(t, TL.setDown + 0.55, 0.14) * 0.45 - th * 0.5;
    const peek = bump(t, 15.95, 0.55);              /* curious look down at the knocking bag */
    c.rx = 0.26 * peek + 0.14 * bump(t, TL.setDown + 0.2, 0.3) + 0.2 * look;
    c.ry = 0.34 * peek + 0.5 * look - 0.22 * bump(t, 13.45, 0.35) + 0.22 * bump(t, 14.05, 0.25);
    c.rz = -0.09 * bump(t, 13.45, 0.4) - 0.12 * look;
    c.gazeX = peek + look - bump(t, 13.45, 0.35) + bump(t, 14.05, 0.25);
    c.gazeY = peek * 0.8;
    c.open = 1 + 0.3 * th - 0.35 * look; c.squint = look * 0.5;
    c.armR = 0.55 * bump(t, TL.setDown + 0.1, 0.35); c.armL = -0.12 * look;
    b.x = cx + 135 * s * d + Math.sin(t * 90) * 7 * s * K;
    b.y = mix(by - 4 * s, fl - 37 * s, d) - 10 * s * K - 18 * s * th;
    b.rz = -0.16 * look + Math.sin(t * 70) * 0.05 * K + 0.1 * th;
    b.leak = Math.max(K, th, look * (0.4 + 0.2 * Math.sin(t * 14)));
  } else if (shocking) {
    c.see = true; c.red = 1; S.red = 1; c.full = !soft; S.lit = 0.55; c.squint = 0.55; c.open = 1.15;
    if (!soft) { c.s = s * mix(0.9, 3.7, ease((t - TL.shock) / 0.16)); c.y = H * 0.52 + 78 * c.s; }
    else c.y = H * 0.5 + 78 * s;
  } else if (t >= TL.unlock) {
    /* THE BAG: bolts retract, the K seal turns, the storm inside is released */
    b.see = true; b.s = s * mix(1.15, 1.4, ease((t - TL.unlock) / 1.2));
    S.lit = 0.6;
    b.bolts = ease((t - TL.unlock) / 0.35);
    b.seal = ease((t - TL.unlock - 0.3) / 0.45);
    b.lid = t < TL.slam ? easeOutBack((t - TL.open) / 0.75) * (t >= TL.open ? 1 : 0) : 0;
    b.leak = t < TL.open ? 0.3 + 0.7 * ease((t - TL.unlock) / 0.8) : t < TL.slam ? 1 : 0.35;
    b.storm = ease((t - TL.open - 0.2) / 0.6) * (1 - ease((t - TL.slam + 0.12) / 0.14));
    b.y = by + 30 * s;
    if (t >= TL.pull && t < TL.slam) {
      const p = ease((t - TL.pull) / (TL.slam - TL.pull));
      c.see = c.full = true; c.red = 1 - p * 0.4; c.open = 1.35; c.gazeY = 1;
      c.x = cx + Math.sin(p * 10) * 110 * s * (1 - p);
      c.s = s * mix(0.85, 0.02, p); c.y = mix(by - 130 * s, b.y, p) + 78 * c.s;
      c.rz = p * 7; c.armL = -2.4; c.armR = 2.4; c.walk = t * 22;
    }
    const k = ease((t - TL.slam - 0.15) / 0.7);     /* bag sinks to make room for the signature */
    b.y = mix(b.y, H * 0.74, k); b.s = mix(b.s, s * 0.95, k);
    b.face = clamp((t - TL.kLight) / 0.5);
    b.rz = Math.sin(t * 46) * 0.06 * bump(t, TL.slam + 0.12, 0.2);
  }

  /* THE K SIGNATURE */
  S.sigilX = cx; S.sigilY = H *.27; S.sigilR = Math.min(78 * s, H * 0.14, W * 0.27);
  S.sigil = clamp((t - TL.stroke[0]) / (TL.stroke[2] + 0.42 - TL.stroke[0]));
  S.sigilA = t >= TL.stroke[0] ? 1 : 0;
  S.form = clamp((t - TL.name) / 1.35);
  S.formA = t >= TL.name ? 1 - ease((t - TL.name - 1.3) / 0.9) : 0;
  S.name = ease((t - TL.name - 0.8) / 0.8);
  S.tag = ease((t - TL.tag) / 1.2);

  /* THE LIVING HOME: the K ring opens into the platform, the mascot walks out of it */
  const p = ease((t - TL.homeStart) / (TL.end - TL.homeStart));
  if (p > 0) {
    S.portal = p;
    const q = ease(p * 1.15 - 0.05);
    c.see = c.full = true; S.lit = 1; c.red = 0;
    c.x = mix(S.sigilX, home.x, q); c.s = mix(0.02, home.s, easeOutBack(p * 1.6));
    c.y = mix(S.sigilY + 70 * home.s, home.y, q) - Math.sin(q * Math.PI) * 90 * s;
    c.happy = bump(t, TL.end - 0.55, 0.3); c.squash = bump(t, TL.end - 0.28, 0.1) * 0.8;
    c.armL = -1.2 * Math.sin(q * Math.PI); c.armR = 1.2 * Math.sin(q * Math.PI); c.open = 1; c.squint = 0;
    b.x = mix(cx, home.x, q); b.y = mix(b.y, home.ky, q); b.s = mix(b.s, 0.02, q);
    S.sigilA = 1 - ease(p * 2.2); S.name *= 1 - ease(p * 4); S.tag *= 1 - ease(p * 4);
    S.chrome = 1 - ease(p * 1.3);
    c.gazeX = clamp((v.px - c.x) / W * 2, -1, 1) * q; c.gazeY = clamp((v.py - c.y) / H * 2, -1, 1) * q;
  }

  for (let i = 0; i < BLINKS.length; i++) c.open *= 1 - 0.96 * bump(t, BLINKS[i][0], BLINKS[i][1]);
  const darkBeat = t >= TL.eyesGone && t < TL.unlock && !shocking;
  S.dark = 1 - p;
  S.floor = t > 5.9 && !darkBeat ? (0.3 + 0.7 * S.lit) * (1 - p) : 0;
  S.signal = t < 7 ? 1 - ease((t - 5) / 2) : 0;
  S.energy = darkBeat ? 0 : (ease(t / TL.s3) * 0.5 + (t >= TL.open && t < TL.slam ? 0.5 : 0) + (t >= TL.kLight ? 0.45 : 0)) * (1 - p);
  S.rain = soft || darkBeat || t < 6 || t > TL.unlock ? 0 : ease((t - 6) / 2) * (0.5 + F);
  const fx = soft ? 0.3 : 1;
  S.flash = (F + nm * 0.55 + sl * 0.45) * fx;

  /* lightning: three strikes, each landing closer */
  const si = t >= TL.name ? 3 : t >= TL.s3 ? 2 : t >= TL.s2 ? 1 : 0;
  S.boltSeed = si * 97 + Math.floor(t * 18);
  if (si < 3) {
    pathAt(si === 0 ? TL.s1 : si === 1 ? TL.s2 : TL.s3, P);
    S.boltX = P.fx * W; S.boltY = by - 90 * s * P.f; S.boltA = F * fx;
  } else { S.boltX = cx; S.boltY = S.sigilY - S.sigilR; S.boltA = nm * fx; }
  S.flashX = S.boltX / W; S.flashY = S.boltY / H;

  S.whisper = ''; S.whisperA = 0;
  for (let i = 0; i < CAPTIONS.length; i++) {
    const w = CAPTIONS[i];
    if (t >= w[0] && t < w[1]) { S.whisper = w[2]; S.whisperA = clamp(Math.min((t - w[0]) * 2, (w[1] - t) * 2)); }
  }
  S.shake = soft ? 0 : th * 9 + K * 3 + sl * 14 + nm * 6 + (shocking ? 18 : 0);
  S.zoom = soft || t >= TL.eyesGone ? 0 : 0.07 * ease((t - TL.look) / 1.3);
  return S;
}
