/* Storm layer: depth rain, ripples, bag-to-K golden dust, shockwaves, whispers. Public API only. */
import { TL } from './timeline.js';
const R = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const K = [[.13, 0, .13, 1], [.86, 0, .19, .63], [.45, .42, .86, 1]];
export function attachStorm(api, host = document.body) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = `position:${host === document.body ? 'fixed' : 'absolute'};inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647;display:none`;
  host.appendChild(c);
  let ac, out, near, far, noise, last = 0, clickAt = null;
  const filt = (type, f, q, to) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const src = () => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; return s; };
  const gesture = (e) => {
    const x = api.getState(); if (x.state !== 'film') { if (!ac) setTimeout(() => api.getState().state === 'film' && audio(), 60); return; }
    audio(); if (e.clientX != null) { const b = c.getBoundingClientRect(); clickAt = [e.clientX - b.left, e.clientY - b.top, x.time]; }
  };
  function audio() {
    const AX = window.AudioContext || window.webkitAudioContext; if (!AX) return;
    if (ac) return void ac.resume();
    ac = new AX(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    [near, far] = [['highpass', 3500], ['lowpass', 900]].map(([t, f]) => { const v = ac.createGain(); v.gain.value = 0; v.connect(out); const s = src(); s.connect(filt(t, f, .5, v)); s.start(); return v; });
  }
  function whisper(i) {
    const at = ac.currentTime, v = ac.createGain(); let node = out;
    if (ac.createStereoPanner) { node = ac.createStereoPanner(); node.pan.value = Math.sin(i * 2.1) * .9; node.connect(out); }
    v.gain.setValueAtTime(.001, at); v.gain.exponentialRampToValueAtTime(.3, at + .12); v.gain.exponentialRampToValueAtTime(.001, at + .42); v.connect(node);
    const s = src(); [[700, 1200], [320, 2200], [350, 800]][i % 3].forEach((f) => s.connect(filt('bandpass', f, 9, v)));
    s.start(at); s.stop(at + .45);
  }
  const WHISPERS = [2.3, 2.75, 3.3, 5.3, 5.75, 6.4, 8.2, 8.6, 9.1, 16.4, 16.85, 17.35];
  const ring = (x, y, age, max) => { if (age < 0 || age > 1) return; g.strokeStyle = `rgba(196,165,255,${(1 - age) * .7})`; g.lineWidth = 3 * (1 - age) + .5; g.beginPath(); g.arc(x, y, age * max, 0, 7); g.stroke(); };
  let raf = 0;
  function frame() {
    const x = api.getState();
    if (x.state === 'destroyed' || x.state === 'failed') { cancelAnimationFrame(raf); removeEventListener('pointerdown', gesture, true); removeEventListener('keydown', gesture, true); c.remove(); if (ac) ac.close(); return; }
    raf = requestAnimationFrame(frame);
    const t = x.time, film = x.state === 'film' && !x.reducedMotion;
    /* Owner 0.0.8: the storm canvas is only shown while the film runs; after
       the film (Home / still / gate) it is display:none so it never sits on
       top of the site as an invisible layer. */
    c.style.display = film ? 'block' : 'none';
    const W = c.clientWidth, H = c.clientHeight;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    g.clearRect(0, 0, W, H);
    const wet = !film ? 0 : t < 5 ? .25 : t < TL.eyesGone ? Math.min(1, .25 + (t - 5) / 7) : t > TL.name ? .3 : 0;
    if (ac) {
      const on = film && !x.muted && !x.paused;
      out.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .08);
      near.gain.setTargetAtTime(wet * .07, ac.currentTime, .2); far.gain.setTargetAtTime(wet * .22, ac.currentTime, .3);
      if (on && !x.quiet && t > last && t - last < .5) WHISPERS.forEach((w, i) => { if (w > last && w <= t) whisper(i); });
    }
    last = t;
    if (!film) return;
    const s = Math.min(H / 600, W / 440), floor = H * .56 + 76 * s, wind = .16 + .1 * Math.sin(t * .8);
    const dens = Math.min(1, W * H / 1.3e6);
    /* far, mid, near */
    [[150, 520, 12, .6, .16], [80, 820, 24, 1, .22], [18, 1300, 60, 2.6, .12]].forEach(([n, v, len, w, a], L) => {
      g.strokeStyle = `rgba(190,200,255,${a * wet})`; g.lineWidth = w; g.beginPath();
      for (let i = 0; i < n * (.4 + .6 * dens); i++) {
        const k = i + L * 997, y = (R(k) * (H + 80) + t * v * (.8 + R(k + 5) * .4)) % (H + 80) - 40, px = ((R(k + 9) * W * 1.4 + y * wind) % (W * 1.4)) - W * .2;
        g.moveTo(px, y); g.lineTo(px + len * wind, y + len);
      }
      g.stroke();
    });
    for (let i = 0; i < 16; i++) { const p = t * 1.4 + R(i), n = Math.floor(p) * 31 + i; if (wet) { g.save(); g.translate(R(n) * W, floor + R(n + 2) * (H - floor)); g.scale(1, .28); ring(0, 0, p % 1, 26 * s * wet); g.restore(); } }
    /* the bag dissolves upward and forges the K */
    const a = TL.pull, b = TL.stroke[2] + .5;
    if (t > a && t < b) {
      const rad = Math.min(78 * s, H * .14, W * .27), h = rad * 1.02, q = (t - a) / (b - a);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 520 * (.5 + .5 * dens); i++) {
        const p = Math.min(1, Math.max(0, (q - R(i) * .35) / .65)); if (!p || p === 1) continue;
        const e = p * p * (3 - 2 * p), k = K[i % 3], u = R(i + 3), swirl = Math.sin(p * Math.PI) * (30 + R(i + 4) * 110) * s, an = R(i + 6) * 6.3 + e * 7;
        const x0 = W / 2 + (R(i + 1) - .5) * 110 * s, y0 = H * .56 + 30 * s + (R(i + 2) - .5) * 70 * s;
        const x1 = W / 2 + (k[0] + (k[2] - k[0]) * u - .5) * h * .96, y1 = H * .27 + (k[1] + (k[3] - k[1]) * u - .5) * h;
        g.fillStyle = i % 6 ? `rgba(160,120,255,${.8 * Math.sin(p * Math.PI)})` : `rgba(244,196,106,${Math.sin(p * Math.PI)})`;
        const z = .8 + R(i + 8) * 1.8; g.fillRect(x0 + (x1 - x0) * e + Math.cos(an) * swirl, y0 + (y1 - y0) * e + Math.sin(an) * swirl * .6, z, z);
      }
      g.globalCompositeOperation = 'source-over';
    }
    ring(W / 2, H * .27, (t - TL.name) / .9, Math.max(W, H) * .5);
    if (clickAt) ring(clickAt[0], clickAt[1], (t - clickAt[2]) / .8, 140);
  }
  addEventListener('pointerdown', gesture, true); addEventListener('keydown', gesture, true);
  frame();
  return api;
}
