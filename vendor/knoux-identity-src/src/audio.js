/* Entirely synthesised Web Audio score - no samples, no third-party material.
   schedule(offset) books every cue from `offset` seconds into the film, so unmuting mid-film stays in sync. */
import { TL, STEPS } from './timeline.js';
import { clamp, mix, rand } from './util.js';

/* the KNOuX sonic signature: three rising sparks, one per stroke of the K */
export const SIGNATURE = [440, 659.25, 987.77];

export function createAudio({ volume = 0.5, context } = {}) {
  const AX = context ? null : (window.AudioContext || window.webkitAudioContext);
  const ac = context || new AX();
  const sources = new Set();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -15; comp.knee.value = 12; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.25;
  const master = ac.createGain(); master.gain.value = volume; master.connect(comp); comp.connect(ac.destination);
  const echo = ac.createDelay(1); echo.delayTime.value = 0.27;
  const fb = ac.createGain(); fb.gain.value = 0.36;
  const ef = ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 2200;
  echo.connect(fb); fb.connect(echo); echo.connect(ef); ef.connect(master);
  const verb = ac.createConvolver();
  {
    const n = (ac.sampleRate * 2.8) | 0, b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; d[i] = lp * Math.pow(1 - i / n, 2.8); } }
    verb.buffer = b;
  }
  const vg = ac.createGain(); vg.gain.value = 0.7; verb.connect(vg); vg.connect(master);
  const nbuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  { const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  let base = 0, skipBefore = 0, bus = master, closed = false;
  const when = (at) => base + at;                  /* at = film time; NaN-free */
  function track(src, extra) {
    sources.add(src);
    src.onended = () => { sources.delete(src); try { src.disconnect(); extra.forEach((n) => n.disconnect()); } catch (e) { /* closed */ } };
  }
  function route(src, at, vol, dur, pan, far, rise) {
    const t = when(at), g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + Math.min(rise, dur * 0.9));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(g); const made = [g]; let node = g;
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); node = p; made.push(p); }
    const dry = ac.createGain(); dry.gain.value = 1 - 0.7 * far; node.connect(dry); dry.connect(bus); made.push(dry);
    if (far > 0) { const s = ac.createGain(); s.gain.value = far; node.connect(s); s.connect(verb); s.connect(echo); made.push(s); }
    return made;
  }
  function tone(f, to, dur, vol, type = 'sine', at = 0, pan = 0, far = 0, rise = 0.005) {
    if (at < skipBefore) return;
    const o = ac.createOscillator(), t = when(at); o.type = type;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
    track(o, route(o, at, vol, dur, pan, far, rise)); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(type, f, to, dur, vol, at = 0, pan = 0, far = 0, rise = 0.005, q = 1) {
    if (at < skipBefore) return;
    const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), t = when(at);
    n.buffer = nbuf; fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
    n.connect(fl); track(n, [fl, ...route(fl, at, vol, dur, pan, far, rise)]);
    n.start(t, rand(at * 13 + f) * Math.max(0, nbuf.duration - dur - 0.1)); n.stop(t + dur + 0.05);
  }
  const foot = (t, pan, v, far) => { tone(70, 30, 0.25, v, 'sine', t, pan, far); tone(150, 55, 0.12, v * 0.5, 'triangle', t, pan, far); noise('bandpass', 3000, 2500, 0.06, v * 0.4, t, pan, far); };
  const knock = (t) => { tone(420, 180, 0.1, 0.35, 'square', t, 0.3); noise('bandpass', 2500, 1800, 0.07, 0.3, t, 0.3); tone(1250, 900, 0.08, 0.07, 'triangle', t, 0.3); };
  const click = (t, f, pan = 0) => { noise('bandpass', f, f * 0.8, 0.035, 0.32, t, pan, 0, 0.002, 6); tone(f * 0.42, f * 0.3, 0.05, 0.12, 'square', t, pan); };
  const thunder = (t, delay, v, len, pan = 0) => { noise('bandpass', 5200, 1500, 0.12, 0.16, t, pan); noise('lowpass', 3500, 70, len, v, t + delay, pan * 0.4, 1, 0.02); };
  const chime = (t, f, v, pan = 0, far = 0.45, len = 1.4) => {
    tone(f, f, len, v, 'sine', t, pan, far, 0.008); tone(f * 2.01, f * 2, len * 0.45, v * 0.3, 'sine', t, pan, far);
    tone(f * 3.98, f * 3.9, len * 0.18, v * 0.14, 'sine', t, pan, far); noise('highpass', 6000, 9000, 0.09, v * 0.5, t, pan, far);
  };

  /* continuous beds (drone + wind) with volume automation that survives a mid-film start */
  function bed(points, offset) {
    const g = ac.createGain(), pts = points;
    const at = (t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return mix(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0] || 1))); } return pts[pts.length - 1][1]; };
    g.gain.setValueAtTime(Math.max(0.0001, at(offset)), ac.currentTime);
    pts.forEach(([t, v]) => { if (t > offset) g.gain.linearRampToValueAtTime(Math.max(0.0001, v), when(t)); });
    g.connect(bus); return g;
  }

  function schedule(offset = 0) {
    bus = ac.createGain(); bus.connect(master);
    base = ac.currentTime + 0.03 - offset; skipBefore = offset - 0.02;
    const hs = TL.heartStop, end = TL.end + 1.5;
    const drone = bed([[0, 0.0001], [3.5, 0.2], [hs - 0.05, 0.3], [hs, 0.0001], [TL.shockEnd + 0.2, 0.0001], [TL.open + 0.6, 0.18], [TL.slam, 0.0001], [TL.kLight, 0.02], [TL.name, 0.28], [TL.homeStart, 0.12], [TL.end, 0.0001]], offset);
    [[38, 0.5, -0.25], [39.5, 0.5, 0.25], [76, 0.2, -0.5], [79.2, 0.2, 0.5], [2300, 0.006, 0]].forEach(([f, v]) => {
      const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = f; og.gain.value = v;
      if (f > 1000) { o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.linearRampToValueAtTime(3300, when(Math.max(hs, offset + 0.1))); }
      o.connect(og); og.connect(drone); track(o, [og]); o.start(); o.stop(when(end));
    });
    const windG = bed([[0, 0.0001], [2, 0.035], [6, 0.06], [TL.s3, 0.11], [hs - 0.05, 0.05], [hs, 0.0001], [TL.kLight, 0.0001], [TL.name + 1, 0.04], [TL.end, 0.0001]], offset);
    const wn = ac.createBufferSource(), wf = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain();
    wn.buffer = nbuf; wn.loop = true; wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.8;
    lfo.frequency.value = 0.13; lg.gain.value = 190; lfo.connect(lg); lg.connect(wf.frequency);
    wn.connect(wf); wf.connect(windG); track(wn, [wf]); track(lfo, [lg]); wn.start(); lfo.start(); wn.stop(when(end)); lfo.stop(when(end));

    /* the signal: faint far pings and distant thunder */
    [[0.5, 1480, -0.7], [1.9, 1760, 0.6], [3.6, 1318, -0.2]].forEach(([t, f, p]) => tone(f, f * 0.995, 0.8, 0.035, 'sine', t, p, 0.95, 0.02));
    noise('lowpass', 900, 60, 2.6, 0.22, 1.2, -0.6, 1, 0.4); noise('lowpass', 700, 60, 2.8, 0.18, 4.8, 0.7, 1, 0.5);
    const lub = (t, v) => { tone(62, 36, 0.2, v, 'sine', t); tone(110, 62, 0.12, v * 0.35, 'triangle', t); };
    const beats = (a, b, b0, b1, v) => { for (let t = a; t < b;) { const bpm = mix(b0, b1, (t - a) / (b - a)); lub(t, v); tone(55, 34, 0.16, v * 0.7, 'sine', t + 0.17); t += 60 / bpm; } };
    beats(0.6, TL.eyesOff, 44, 58, 0.45); beats(7.6, hs, 62, 112, 0.5);
    noise('bandpass', 420, 900, 1.5, 0.1, 4.2, 0, 0.4, 0.6, 3);
    STEPS.forEach((s) => foot(s.t, s.pan, s.v, s.far));
    thunder(TL.s1, 0.9, 0.5, 1.8, -0.7); thunder(TL.s2, 0.45, 0.55, 1.8, 0.65); thunder(TL.s3, 0.1, 0.7, 2.2, 0);
    chime(TL.s1 + 0.05, SIGNATURE[0] / 2, 0.035, -0.5, 0.9); chime(TL.s2 + 0.05, SIGNATURE[1] / 2, 0.05, 0.5, 0.8); chime(TL.s3 + 0.05, SIGNATURE[2] / 2, 0.065, 0, 0.7);
    tone(130, 55, 0.2, 0.5, 'triangle', TL.setDown + 0.55, 0.35); noise('lowpass', 1200, 200, 0.12, 0.35, TL.setDown + 0.55, 0.35); click(TL.setDown + 0.6, 3100, 0.35);
    TL.knock.forEach(knock);
    tone(58, 24, 0.9, 0.95, 'sine', TL.thud, 0.25); noise('lowpass', 420, 70, 0.5, 0.5, TL.thud, 0.25);
    /* the scare */
    tone(300, 1400, 0.8, 0.2, 'sawtooth', TL.shock, -0.4); tone(317, 1530, 0.8, 0.2, 'sawtooth', TL.shock, 0.4); noise('highpass', 900, 3000, 0.5, 0.3, TL.shock); tone(48, 24, 0.7, 0.6, 'sine', TL.shock);
    tone(3100, 3100, 0.9, 0.03, 'sine', TL.shockEnd, 0, 0, 0.05);
    /* the lock: four bolts, a ratcheting seal, a servo, the hinge */
    [0, 0.07, 0.15, 0.22].forEach((d, i) => click(TL.unlock + d, 2300 + i * 240, [-0.45, -0.2, 0.2, 0.45][i]));
    for (let i = 0; i < 6; i++) click(TL.unlock + 0.32 + i * 0.07, 1500 + i * 60);
    tone(180, 420, 0.45, 0.07, 'sawtooth', TL.unlock + 0.3, 0, 0.2, 0.1); click(TL.unlock + 0.77, 900); tone(96, 60, 0.3, 0.4, 'sine', TL.unlock + 0.77);
    noise('bandpass', 600, 2200, 0.7, 0.42, TL.open, 0, 0.2, 0.2, 12);
    noise('bandpass', 300, 2600, 1.1, 0.16, TL.open + 0.1, -0.3, 0.4, 0.5, 2); noise('bandpass', 2400, 500, 1.0, 0.13, TL.open + 0.2, 0.3, 0.4, 0.4, 2);
    SIGNATURE.forEach((f, i) => tone(f * 2, f * 2.04, 0.9, 0.035, 'sine', TL.open + 0.15 + i * 0.12, i - 1, 0.8, 0.2));
    noise('bandpass', 200, 4000, 1.05, 0.45, TL.pull, 0, 0, 1.0);
    tone(150, 40, 0.3, 0.6, 'square', TL.slam); noise('lowpass', 1500, 200, 0.2, 0.5, TL.slam); tone(880, 860, 0.5, 0.05, 'triangle', TL.slam, 0, 0.5);
    /* the signature */
    TL.stroke.forEach((t, i) => { noise('highpass', 2500, 7000, 0.3, 0.12, t, (i - 1) * 0.5); chime(t + 0.02, SIGNATURE[i], 0.17, (i - 1) * 0.55, 0.5, 1.8); });
    noise('highpass', 300, 5000, 0.6, 0.15, TL.name - 0.55, 0, 0, 0.53);
    thunder(TL.name, 0.1, 0.75, 2.6); tone(46, 22, 1.8, 0.85, 'sine', TL.name);
    [110, 164.81, 246.94].forEach((f, i) => tone(f, f * 0.99, 2.8, 0.17 - i * 0.03, 'triangle', TL.name + 0.02, (i - 1) * 0.4, 0.35, 0.08));
    noise('bandpass', 500, 3200, 1.4, 0.12, TL.homeStart, 0, 0.5, 0.9, 2);       /* portal */
    /* warm ending: the signature, resolved */
    [523.25, 659.25, 783.99].forEach((f, i) => tone(f, f, 1.5, 0.13, 'sine', TL.homeStart + 0.55 + i * 0.04, (i - 1) * 0.3, 0.3, 0.12));
    chime(TL.end - 0.35, 1046.5, 0.08, 0, 0.5, 1.2);
  }

  function ramp(g, v, sec) { const t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + sec); }
  function stopScore(fade = 0.12) {
    const old = bus; if (old === master) return;
    ramp(old.gain, 0, fade); bus = master;
    const t = ac.currentTime + fade + 0.02;
    sources.forEach((s) => { try { s.stop(t); } catch (e) { /* already stopped */ } });
    setTimeout(() => { try { old.disconnect(); } catch (e) { /* closed */ } }, (fade + 0.1) * 1000);
  }
  /* tiny cue for the living mascot */
  function spark(pan = 0) {
    if (closed) return;
    base = ac.currentTime + 0.02; skipBefore = -1;
    SIGNATURE.forEach((f, i) => chime(i * 0.07, f * 2, 0.045, pan, 0.3, 0.5));
  }

  return {
    context: ac, schedule, stop: stopScore, spark,
    setMuted(m) { if (!closed) ramp(master.gain, m ? 0 : volume, 0.15); },
    suspend: () => (closed || !ac.suspend ? Promise.resolve() : ac.suspend().catch(() => {})),
    resume: () => (closed || !ac.resume ? Promise.resolve() : ac.resume().catch(() => {})),
    get running() { return ac.state === 'running'; },
    get activeSources() { return sources.size; },
    get closed() { return closed; },
    /* let the warm ending ring out, then release the hardware */
    close(tail = 0.12) {
      if (closed) return; closed = true;
      try { ramp(master.gain, 0, Math.max(tail, 0.05)); } catch (e) { /* ignore */ }
      setTimeout(() => { sources.forEach((s) => { try { s.stop(); } catch (e) { /* ok */ } }); sources.clear(); if (ac.close) ac.close().catch(() => {}); }, tail * 1000 + 60);
    },
  };
}
