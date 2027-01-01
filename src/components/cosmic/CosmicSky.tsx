'use client';

/**
 * CosmicSky — the one living sky shared by Build and WordPress.
 *
 * A single bounded canvas paints the whole atmosphere: drifting nebula banks,
 * two star depths with constellation links, small ringed worlds, occasional
 * meteors, lightning storms and event pulses (a key was linked, a model was
 * chosen, a task started or finished). Every Build surface and every WordPress
 * surface mounts the same component, so the sky reads as one universe.
 *
 * Real time of day: the palette is derived from the device clock — deep night,
 * blue dawn, a restrained day-dusk and a violet evening — recomputed each
 * minute, never from a query parameter or a fabricated state.
 *
 * Performance and accessibility are contracts, not aspirations:
 *   - one rAF loop, capped near 30fps, skipped entirely when hidden;
 *   - reduced motion paints one stable frame and stops;
 *   - mean paint time, star count and motion mode are published as data
 *     attributes so tests measure the real renderer, not a claim.
 *
 * The ambient level decides what the sky may spend, not whether it lives.
 * The sky is the product's identity — the one universe Build and WordPress
 * share — so it keeps a bounded heartbeat at every level and stops for one
 * reason alone: the visitor asked for less motion. A host that measured
 * slowly once must not be able to delete the sky with a single reading.
 */
import { useEffect, useRef } from 'react';
import { CosmicColor, mixColor, paintPlanet, rgba } from './planet';
import {
  ACTIVATION_DURATION_MS, activationPhase, cueAtmosphere, lightningBranches, listenAtmosphere,
  seededRandom, type ActivationPhase, type AtmosphereCue, type LightningPoint,
} from '@/components/build/dev/living-atmosphere';
import { ambientLevel, onAmbientLevel, type AmbientLevel } from '@/lib/motion/ambient-director';
import { readKnouxColor } from '@/lib/knoux-runtime-colors';

type Star = { x: number; y: number; depth: number; phase: number; cadence: number; spectrum: number };
type Planet = { x: number; y: number; depth: number; radius: number; tone: [number, number, number]; ring: boolean; drift: number; phase: number };
type Pulse = { at: number; kind: 'success' | 'error' | 'confirm'; x: number; y: number };
type Vapor = { x: number; y: number; radius: number; opacity: number; drift: number; phase: number; edge: 'top' | 'right' | 'bottom' | 'left' | 'planet' };
type PhaseTone = { sky: [number, number, number]; nebula: [number, number, number]; star: [number, number, number]; glow: number };
type Sky = {
  width: number; height: number; time: number; storm: number; nextStorm: number;
  pendingWake: boolean; cloudX: number; cloudY: number; branches: LightningPoint[][];
  trail: number; nextTrail: number; trailX: number; trailY: number; offsetX: number; offsetY: number;
  pulses: Pulse[]; vapor: Vapor[]; lastVaporSpawn: number; phase: PhaseTone; phaseAt: number;
  /** Owner directive 2027-01-01: the Build section runs a stormier sky so lightning and thunder are a constant presence. */
  stormy: boolean;
};

/** Device-clock phase of day, 0..1 from local hours. */
export function dayFraction(date = new Date()): number {
  return (date.getHours() + date.getMinutes() / 60) / 24;
}

const NIGHT: PhaseTone = { sky: [7, 5, 14], nebula: [143, 51, 255], star: [233, 215, 255], glow: 1 };
const DAWN: PhaseTone = { sky: [12, 12, 26], nebula: [116, 96, 220], star: [206, 214, 255], glow: .78 };
const DAY: PhaseTone = { sky: [15, 18, 36], nebula: [92, 116, 214], star: [198, 216, 255], glow: .55 };
const DUSK: PhaseTone = { sky: [16, 8, 24], nebula: [205, 64, 230], star: [236, 208, 244], glow: .85 };

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function mixTone(a: PhaseTone, b: PhaseTone, t: number): PhaseTone {
  const mix3 = (x: [number, number, number], y: [number, number, number]) =>
    [lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)] as [number, number, number];
  return { sky: mix3(a.sky, b.sky), nebula: mix3(a.nebula, b.nebula), star: mix3(a.star, b.star), glow: lerp(a.glow, b.glow, t) };
}
function smooth(t: number) { return t * t * (3 - 2 * t); }

/** The palette follows the visitor's real clock: night → dawn → day → dusk. */
export function phaseTone(fraction: number): PhaseTone {
  const h = ((fraction % 1) + 1) % 1 * 24;
  if (h < 4.5) return NIGHT;
  if (h < 7) return mixTone(NIGHT, DAWN, smooth((h - 4.5) / 2.5));
  if (h < 10) return mixTone(DAWN, DAY, smooth((h - 7) / 3));
  if (h < 16.5) return DAY;
  if (h < 19.5) return mixTone(DAY, DUSK, smooth((h - 16.5) / 3));
  if (h < 22) return mixTone(DUSK, NIGHT, smooth((h - 19.5) / 2.5));
  return NIGHT;
}

export function dayLabel(fraction: number): 'night' | 'dawn' | 'day' | 'dusk' {
  const h = ((fraction % 1) + 1) % 1 * 24;
  if (h >= 4.5 && h < 8.5) return 'dawn';
  if (h >= 8.5 && h < 17) return 'day';
  if (h >= 17 && h < 21.5) return 'dusk';
  return 'night';
}

function nebula(ctx: CanvasRenderingContext2D, sky: Sky, energy: number) {
  const { width, height, time, phase } = sky;
  const banks = [
    { x: width * (.82 + Math.sin(time * .09) * .055), y: height * (.23 + Math.cos(time * .077) * .075), radius: Math.min(width * .5, 590), tone: phase.nebula, density: .42 },
    { x: width * (.14 + Math.cos(time * .062) * .045), y: height * (.75 + Math.sin(time * .084) * .06), radius: Math.min(width * .36, 450), tone: mixColor(phase.nebula, [252, 48, 182], .64), density: .34 },
    { x: width * (.63 + Math.cos(time * .051) * .04), y: height * (.91 + Math.sin(time * .065) * .055), radius: Math.min(width * .4, 460), tone: mixColor(phase.nebula, [40, 210, 255], .76), density: .26 },
  ];
  for (const { x, y, radius, tone, density } of banks) {
    const haze = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, radius));
    haze.addColorStop(0, rgba(tone, (density + energy * .1) * phase.glow));
    haze.addColorStop(.24, rgba(tone, density * .8 * phase.glow));
    haze.addColorStop(.59, rgba(tone, density * .34 * phase.glow));
    haze.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = haze;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
}

function starPosition(star: Star, sky: Sky, still: boolean): LightningPoint {
  return [((star.x + sky.time * .00085 * star.depth) % 1) * sky.width + (still ? 0 : sky.offsetX * star.depth),
    star.y * sky.height + (still ? 0 : sky.offsetY * star.depth)];
}

function starfield(ctx: CanvasRenderingContext2D, sky: Sky, stars: Star[], energy: number, still: boolean) {
  const count = sky.width < 700 ? 48 : stars.length;
  const blue = mixColor(sky.phase.star, [145, 229, 255], .55);
  const rose = mixColor(sky.phase.star, [255, 168, 206], .48);
  for (let index = 0; index < count; index++) {
    const star = stars[index];
    const [x, y] = starPosition(star, sky, still);
    const twinkle = (.52 + Math.sin(sky.time * star.cadence + star.phase) * .25 + Math.sin(sky.time * 1.63 + star.phase * 2) * .13) * star.depth * sky.phase.glow;
    const size = .65 + star.depth * 1.28;
    const tone = star.spectrum > .72 ? blue : star.spectrum < .23 ? rose : sky.phase.star;
    if (star.depth > .86) {
      const shine = Math.min(.9, twinkle + energy * .3);
      ctx.fillStyle = rgba(tone, shine * .18);
      ctx.fillRect(x - size * 1.1, y + size * .37, size * 3.2, size * .26);
      ctx.fillRect(x + size * .37, y - size * 1.1, size * .26, size * 3.2);
    }
    ctx.fillStyle = rgba(tone, Math.min(.97, twinkle + energy * .28));
    ctx.fillRect(x, y, size, size);
    const other = stars[index + 1];
    if (index % 5 !== 0 || !other || Math.hypot(other.x - star.x, other.y - star.y) >= .22) continue;
    const [endX, endY] = starPosition(other, sky, still);
    ctx.strokeStyle = rgba(sky.phase.nebula, twinkle * (.13 + energy * .3));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(endX, endY); ctx.stroke();
  }
}

function planets(ctx: CanvasRenderingContext2D, sky: Sky, planets: Planet[], still: boolean) {
  const count = sky.width < 700 ? 2 : planets.length;
  for (let index = 0; index < count; index++) {
    const planet = planets[index];
    const drift = still ? 0 : sky.time * planet.drift;
    const bob = still ? 0 : Math.sin(sky.time * .11 + planet.phase) * 6;
    const x = ((planet.x + drift * .001) % 1.1) * sky.width - sky.width * .05 + (still ? 0 : sky.offsetX * planet.depth * 1.6);
    const y = planet.y * sky.height + bob + (still ? 0 : sky.offsetY * planet.depth * 1.6);
    const radius = planet.radius * Math.min(1, sky.width / 1100 + .45);
    paintPlanet(ctx, x, y, radius, planet.tone, sky.phase.glow, planet.ring);
  }
}

function shootingStar(ctx: CanvasRenderingContext2D, sky: Sky) {
  const flight = sky.time - sky.trail;
  if (flight < 0 || flight >= .65) return;
  const x = sky.width * sky.trailX - flight * 73, y = sky.height * sky.trailY + flight * 35;
  const trace = ctx.createLinearGradient(x + 40, y - 19, x, y);
  trace.addColorStop(0, rgba(sky.phase.nebula, 0));
  trace.addColorStop(1, rgba(sky.phase.star, Math.sin(flight / .65 * Math.PI) * .7));
  ctx.strokeStyle = trace;
  ctx.beginPath(); ctx.moveTo(x + 40, y - 19); ctx.lineTo(x, y); ctx.stroke();
}

function lightning(ctx: CanvasRenderingContext2D, sky: Sky, visibleSeconds: number) {
  const elapsed = visibleSeconds - sky.storm;
  if (elapsed < 0 || elapsed > 1.4) return;
  const flash = Math.min(1, (elapsed + .025) * 11) * Math.exp(-elapsed * 2.9);
  if (flash <= .02) return;
  const x = sky.width * sky.cloudX, y = sky.height * sky.cloudY, radius = Math.min(sky.width * .27, 290);
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, readKnouxColor('--brand', flash * .44));
  glow.addColorStop(.45, readKnouxColor('--brand', flash * .15));
  glow.addColorStop(1, readKnouxColor('--brand', 0));
  ctx.fillStyle = glow; ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  ctx.save(); ctx.translate(x, y); ctx.scale(radius, radius); ctx.lineWidth = 1 / radius;
  for (const [index, branch] of sky.branches.entries()) {
    ctx.strokeStyle = readKnouxColor(index === 0 ? '--text-1' : '--text-2', flash * .8);
    ctx.beginPath(); ctx.moveTo(...branch[0]);
    for (const point of branch.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }
  ctx.restore();
}

/** Event pulses: real user actions ripple through the sky, calm and bounded. */
function pulses(ctx: CanvasRenderingContext2D, sky: Sky) {
  sky.pulses = sky.pulses.filter((pulse) => sky.time - pulse.at < 1.6);
  for (const pulse of sky.pulses) {
    const t = (sky.time - pulse.at) / 1.6;
    const ease = 1 - Math.pow(1 - t, 3);
    const fade = (1 - t) * .5;
    const x = sky.width * pulse.x, y = sky.height * pulse.y;
    const radius = 26 + ease * Math.min(sky.width * .24, 240);
    const tone: [number, number, number] = pulse.kind === 'error' ? [255, 138, 156]
      : pulse.kind === 'confirm' ? [178, 156, 255] : [196, 168, 255];
    ctx.strokeStyle = rgba(tone, fade * .55);
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * .8);
    glow.addColorStop(0, rgba(tone, fade * .16));
    glow.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, radius * .8, 0, Math.PI * 2); ctx.fill();
    // Six sparks ride the wavefront outward, then dissolve.
    for (let spark = 0; spark < 6; spark++) {
      const angle = (spark / 6) * Math.PI * 2 + pulse.at;
      const sx = x + Math.cos(angle) * radius, sy = y + Math.sin(angle) * radius * .82;
      ctx.fillStyle = rgba(tone, fade * .8);
      ctx.fillRect(sx, sy, 1.6, 1.6);
    }
  }
}

function activation(ctx: CanvasRenderingContext2D, sky: Sky, phase: ActivationPhase | null, energy: number) {
  if (!phase || phase === 'prepare') return;
  const x = sky.width * .52, y = sky.height * .36;
  const radius = Math.min(sky.width * .42, 430);
  ctx.save(); ctx.strokeStyle = readKnouxColor('--text-2', energy * .12);
  ctx.beginPath(); ctx.ellipse(x, y, radius, radius * .18, -.12, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}

function newVapor(index: number, random: () => number): Vapor {
  const edge = ['top', 'right', 'bottom', 'left'][index % 4] as Vapor['edge'];
  return {
    x: random(), y: random(),
    radius: 18 + random() * 26,
    opacity: .07 + random() * .16,
    drift: .12 + random() * .26,
    phase: random() * Math.PI * 2,
    edge,
  };
}

/** Soft steam/vapor wisps rising around planet edges and along screen edges.
    Slow drift + fade + slight scale; never opaque enough to obscure text. */
function paintVapor(ctx: CanvasRenderingContext2D, sky: Sky, still: boolean) {
  const { width, height, time } = sky;
  // Tick vapor positions upward and inject fresh wisps at the edges so the
  // wisp field never empties, but only when motion is allowed.
  if (!still) {
    for (const w of sky.vapor) {
      w.y -= w.drift * .004;
      w.phase += .012;
      w.opacity += (Math.sin(w.phase) * .02 - w.opacity) * .05;
      if (w.y < -0.08 || w.opacity < .01) Object.assign(w, newVapor(sky.vapor.indexOf(w), () => Math.random()));
    }
    // Occasionally spawn a fresh edge wisp.
    if (time - sky.lastVaporSpawn >= 700 + Math.random() * 900) {
      sky.lastVaporSpawn = time;
      sky.vapor.push(newVapor(sky.vapor.length, Math.random));
      if (sky.vapor.length > 22) sky.vapor.shift();
    }
  }
  for (const w of sky.vapor) {
    const sx = w.x * width, sy = w.y * height;
    const r = w.radius * (1 + Math.sin(w.phase) * .08);
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 1.6);
    const tone: CosmicColor = w.edge === 'planet' ? [224, 91, 162] : [196, 132, 252];
    glow.addColorStop(0, rgba(tone, Math.max(0, w.opacity * .5)));
    glow.addColorStop(.45, rgba(tone, Math.max(0, w.opacity * .16)));
    glow.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    // A faint rising tail beneath the wisp head.
    const tail = ctx.createLinearGradient(sx, sy + r * .4, sx, sy - r * .4);
    tail.addColorStop(0, rgba(tone, Math.max(0, w.opacity * .16)));
    tail.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = tail;
    ctx.beginPath(); ctx.moveTo(sx - r * .3, sy + r * .4); ctx.lineTo(sx + r * .3, sy + r * .4); ctx.lineTo(sx, sy - r * .4); ctx.closePath(); ctx.fill();
  }
}

function advanceEvents(sky: Sky, random: () => number, visibleSeconds: number, wakeElapsed: number) {
  const activationStrike = sky.pendingWake && wakeElapsed >= 700 && wakeElapsed < ACTIVATION_DURATION_MS;
  if (activationStrike || (!sky.pendingWake && visibleSeconds >= sky.nextStorm)) {
    sky.storm = visibleSeconds; sky.cloudX = .63 + random() * .26; sky.cloudY = .12 + random() * .24;
    sky.branches = lightningBranches(random); sky.pendingWake = false;
    sky.nextStorm = visibleSeconds + (sky.stormy ? 7 + random() * 9 : 18 + random() * 23);
    // The same event paints the bolt and starts its thunder. No audio storm timer exists.
    cueAtmosphere(activationStrike ? 'activation-storm' : 'ambient-storm');
  }
  if (sky.time < sky.nextTrail) return;
  sky.trail = sky.time; sky.trailX = .58 + random() * .3; sky.trailY = .07 + random() * .24;
  sky.nextTrail = sky.time + 9 + random() * 12;
}

const PULSE_CUES: Partial<Record<AtmosphereCue, Pulse['kind']>> = {
  success: 'success', 'provider-authenticated': 'success', ready: 'success',
  error: 'error', cancel: 'error', confirm: 'confirm', settle: 'confirm',
};

export function CosmicSky({ reduced = false, className, nightOnly = false }: Readonly<{ reduced?: boolean; className?: string; /** Keep the deep violet-black palette at every hour (owner directive 2027-01-01: the Build section keeps the dark Home-header palette all day). */ nightOnly?: boolean }>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current, stage = surface?.parentElement, ctx = surface?.getContext('2d');
    if (!surface || !stage || !ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)'), random = seededRandom();
    const stars = Array.from({ length: 120 }, () => ({ x: random(), y: random(), depth: .2 + random() * .8, phase: random() * Math.PI * 2, cadence: .35 + random() * 1.05, spectrum: random() }));
    const worlds: Planet[] = [
      { x: .12, y: .26, depth: .85, radius: 21, tone: [157, 86, 235], ring: true, drift: .44, phase: random() * 6 },
      { x: .96, y: .13, depth: .6, radius: 32, tone: [89, 128, 244], ring: false, drift: .53, phase: random() * 6 },
      { x: .74, y: .64, depth: .4, radius: 8, tone: [224, 91, 162], ring: false, drift: .74, phase: random() * 6 },
    ];
    /** Soft steam/vapor wisps rising around planet edges and along screen edges. */
    const vapor: Vapor[] = [];
    const vaporCount = stage.clientWidth < 700 ? 6 : 14;
    for (let i = 0; i < vaporCount; i++) vapor.push(newVapor(i, random));
    const sky: Sky = { width: 0, height: 0, time: 0, storm: -100, nextStorm: 12 + random() * 8,
      pendingWake: false, cloudX: .83, cloudY: .22, branches: [], trail: -100, nextTrail: 6 + random() * 5,
      trailX: .7, trailY: .13, offsetX: 0, offsetY: 0, pulses: [], vapor, lastVaporSpawn: 0, phase: NIGHT, phaseAt: 0,
      stormy: nightOnly };
    let frame = 0, previous = 0, pointerX = 0, pointerY = 0, decay: number | undefined;
    let pulseOrigin: LightningPoint | null = null;
    let wakeStarted = -Infinity, paints = 0, paintTotal = 0;
    // The banks are three very large radial gradients. Painting them into the
    // live surface every frame meant filling more than a million pixels three
    // times per frame, and they drift on a cycle of about a minute. They are
    // therefore painted into a quarter-resolution buffer a few times a second
    // and blitted in between: radial gradients scale without loss, so the sky
    // is the same sky for a fraction of the work.
    let haze: HTMLCanvasElement | null = null, hazeCtx: CanvasRenderingContext2D | null = null;
    let hazeAt = -Infinity;
    const HAZE_INTERVAL = 320;
    const HAZE_SCALE = 0.25;
    let level: AmbientLevel = ambientLevel();
    let presented = false;
    let accumulatedVisibleMs = 0, visibleSince: number | null = null;
    let bounds = stage.getBoundingClientRect();

    function updatePhase() {
      const fraction = dayFraction();
      // Owner directive 2027-01-01: Build keeps the deep violet-black Home
      // header palette at every hour — the same night sky that anchors the
      // homepage. Other surfaces keep the real-clock phase.
      sky.phase = nightOnly ? NIGHT : phaseTone(fraction);
      sky.phaseAt = fraction;
      surface!.dataset.dayPhase = nightOnly ? 'night' : dayLabel(fraction);
      // The painted CSS layers (drawn sky, limbs, banks) tint with the same
      // real clock through one variable on the host.
      stage!.style.setProperty('--cosmic-glow', sky.phase.glow.toFixed(3));
    }
    function clearActivation() {
      wakeStarted = -Infinity;
      sky.pendingWake = false; sky.storm = -100; sky.trail = -100;
      window.clearTimeout(decay); delete stage!.dataset.cosmicEnergy; delete stage!.dataset.cosmicPhase;
      const shell = document.querySelector('.r3-shell') as HTMLElement | null;
      if (shell) { delete shell.dataset.cosmicEnergy; delete shell.dataset.cosmicPhase; }
    }
    function draw(now: number) {
      frame = 0;
      if (document.hidden || !sky.width || !sky.height) return;
      const still = reduced || motion.matches;
      if (!still) frame = requestAnimationFrame(draw);
      // The sky drifts: its banks take about a minute to cross and its stars
      // take minutes more. Nothing in it needs thirty frames a second, and
      // every frame it paints is a full-viewport texture the compositor has
      // to upload and blend. A host that has been measured as tight gets
      // fewer still.
      const cadence = level === 'still' ? 240 : level === 'calm' ? 110 : 66;
      if (!still && previous && now - previous < cadence) return;
      // A frame's timestamp can precede a wake gesture queued in that frame.
      const frameStarted = performance.now();
      const wakeElapsed = Math.max(0, frameStarted - wakeStarted);
      const visibleSeconds = (accumulatedVisibleMs + (visibleSince === null ? 0 : frameStarted - visibleSince)) / 1000;
      if (!still) {
        // Smooth star movement uses a bounded step; storms use visible elapsed time.
        sky.time += Math.min((now - (previous || now)) / 1000, .075);
        advanceEvents(sky, random, visibleSeconds, wakeElapsed);
      }
      previous = now;
      sky.offsetX += (pointerX - sky.offsetX) * .1; sky.offsetY += (pointerY - sky.offsetY) * .1;
      const phase = still ? null : activationPhase(wakeElapsed);
      // A frame gap longer than a phase window must not silently skip that
      // phase: emit every boundary crossed since the last painted phase so
      // observers see the full sequence even on a loaded host.
      if (phase) {
        const order: ActivationPhase[] = ['prepare', 'gather', 'discharge', 'settle'];
        const last = stage!.dataset.cosmicPhase as ActivationPhase | undefined;
        const from = last && order.includes(last) ? order.indexOf(last) + 1 : order.indexOf(phase);
        for (let i = from; i <= order.indexOf(phase); i++) {
          stage!.dataset.cosmicPhase = order[i];
          const shell = document.querySelector('.r3-shell') as HTMLElement | null;
          if (shell) shell.dataset.cosmicPhase = order[i];
        }
      } else {
        delete stage!.dataset.cosmicPhase;
        const shell = document.querySelector('.r3-shell') as HTMLElement | null;
        if (shell) delete shell.dataset.cosmicPhase;
      }
      const energy = phase ? Math.pow(1 - wakeElapsed / ACTIVATION_DURATION_MS, 1.5) : 0;
      const renderStarted = performance.now();
      ctx!.clearRect(0, 0, sky.width, sky.height);
      // The banks are cached in a quarter-resolution buffer and refreshed a few
      // times a second; the stars and worlds are drawn at full resolution on
      // top of them every frame.
      const hazeWidth = Math.max(1, Math.round(sky.width * HAZE_SCALE));
      const hazeHeight = Math.max(1, Math.round(sky.height * HAZE_SCALE));
      if (!haze || haze.width !== hazeWidth || haze.height !== hazeHeight) {
        haze = document.createElement('canvas'); haze.width = hazeWidth; haze.height = hazeHeight;
        hazeCtx = haze.getContext('2d');
        hazeAt = -Infinity;
      }
      if (now - hazeAt >= (still ? Infinity : HAZE_INTERVAL)) {
        hazeCtx!.setTransform(hazeWidth / sky.width, 0, 0, hazeHeight / sky.height, 0, 0);
        hazeCtx!.clearRect(0, 0, sky.width, sky.height);
        nebula(hazeCtx!, sky, energy);
        hazeAt = now;
      }
      ctx!.drawImage(haze!, 0, 0, sky.width, sky.height);
      starfield(ctx!, sky, stars, energy, still); planets(ctx!, sky, worlds, still);
      paintVapor(ctx!, sky, still);
      if (!still) { shootingStar(ctx!, sky); lightning(ctx!, sky, visibleSeconds); pulses(ctx!, sky); activation(ctx!, sky, phase, energy); }
      paintTotal += performance.now() - renderStarted; paints++;
      surface!.dataset.motion = still ? 'stable' : 'animated';
      surface!.dataset.stars = String(sky.width < 700 ? 48 : stars.length);
      surface!.dataset.planets = String(sky.width < 700 ? 2 : worlds.length);
      surface!.dataset.paints = String(paints);
      surface!.dataset.meanPaintMs = (paintTotal / paints).toFixed(3);
    }
    /**
     * The page's own first frame comes first.
     *
     * The atmosphere is a full-viewport canvas. Painting it while the page
     * is still assembling itself means the compositor cannot present the
     * page until the sky is ready — which is what a visitor experiences as a
     * page that hangs and then arrives. So the sky waits for the browser to
     * have presented a frame of the page itself, and only then starts.
     */
    function afterFirstPaint(then: () => void) {
      requestAnimationFrame(() => requestAnimationFrame(() => then()));
    }
    function refresh() {
      cancelAnimationFrame(frame); previous = 0;
      const now = performance.now();
      const still = reduced || motion.matches;
      if (document.hidden || still || !sky.width || !sky.height) {
        if (visibleSince !== null) accumulatedVisibleMs += now - visibleSince;
        visibleSince = null;
        clearActivation();
      } else visibleSince ??= now;
      if (!document.hidden) {
        if (still) {
          // A static sky has exactly one frame. Paint it in the very next
          // animation frame: headless compositors only emit LCP once a frame
          // after the first paint is presented, so deferring this frame
          // defers the page's LCP entry as well. The haze buffer keeps the
          // raster cheap enough to not hold that frame back.
          hazeAt = -Infinity;
          frame = requestAnimationFrame(draw);
        } else if (!presented) {
          afterFirstPaint(() => { presented = true; refresh(); });
        } else frame = requestAnimationFrame(draw);
      }
    }
    function resize() {
      // The ResizeObserver fires once when observation starts, immediately
      // after the explicit first call below; re-sizing to the same box must be
      // a no-op, or reduced motion paints twice for one layout.
      const nextWidth = surface!.clientWidth, nextHeight = surface!.clientHeight;
      // The still frame is the only one a reduced-motion visitor ever sees:
      // paint it at CSS resolution — half the pixels, same sky.
      const dpr = (reduced || motion.matches) ? 1 : Math.min(devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.round(nextWidth * dpr), pixelHeight = Math.round(nextHeight * dpr);
      if (sky.width === nextWidth && sky.height === nextHeight && surface!.width === pixelWidth && surface!.height === pixelHeight) return;
      bounds = stage!.getBoundingClientRect(); sky.width = nextWidth; sky.height = nextHeight;
      surface!.width = pixelWidth; surface!.height = pixelHeight;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0); updatePhase(); refresh();
    }
    function follow(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || reduced || motion.matches) return;
      const x = (event.clientX - bounds.left) / Math.max(1, sky.width);
      const y = (event.clientY - bounds.top) / Math.max(1, sky.height);
      if (x < 0 || x > 1 || y < 0 || y > 1) {
        settle();
        return;
      }
      pulseOrigin = [x, y];
      pointerX = (x - .5) * 14;
      pointerY = (y - .5) * 10;
    }
    const settle = () => { pointerX = 0; pointerY = 0; pulseOrigin = null; };
    const unsubscribe = listenAtmosphere((cue) => {
      if (reduced || motion.matches || document.hidden) return;
      const pulseKind = PULSE_CUES[cue];
      if (pulseKind) {
        // Bounded queue: a burst of results never stacks more than four rings.
        const [x, y] = pulseOrigin ?? [.5, .42];
        sky.pulses.push({ at: sky.time, kind: pulseKind, x: Math.min(.93, Math.max(.07, x)), y: Math.min(.9, Math.max(.1, y)) });
        if (sky.pulses.length > 4) sky.pulses.shift();
      }
      if (cue !== 'wake') return;
      const shell = document.querySelector('.r3-shell') as HTMLElement | null;
      // A wake is one bounded activation. Repeated user triggers during its
      // active phase sequence are coalesced instead of restarting at prepare.
      if (stage.dataset.cosmicEnergy === 'active' || shell?.dataset.cosmicEnergy === 'active') return;
      wakeStarted = performance.now(); sky.pendingWake = true;
      stage.dataset.cosmicEnergy = 'active'; stage.dataset.cosmicPhase = 'prepare';
      // BuildAtmosphere is a sibling (not a child) of .r3-shell on /build, so
      // canvas.parentElement is not the shell root. Decorate .r3-shell too so
      // the R3 shell's activation attribute is visible to consumers (tests,
      // CSS, etc.) that query the shell element directly.
      if (shell) { shell.dataset.cosmicEnergy = 'active'; shell.dataset.cosmicPhase = 'prepare'; }
      window.clearTimeout(decay); decay = window.setTimeout(clearActivation, ACTIVATION_DURATION_MS);
    });
    // The sky follows the real clock without polling every frame. A static
    // (reduced-motion) frame only repaints when the palette actually moves to
    // a new minute, so the interval never counts as animation.
    let lastMinute = Math.floor(dayFraction() * 1440);
    const clock = window.setInterval(() => {
      const minute = Math.floor(dayFraction() * 1440);
      updatePhase();
      if ((reduced || motion.matches) && minute !== lastMinute) refresh();
      lastMinute = minute;
    }, 60_000);
    const observer = new ResizeObserver(resize); observer.observe(stage);
    motion.addEventListener('change', refresh); document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pointermove', follow, { passive: true });
    document.documentElement.addEventListener('pointerleave', settle);
    const stopAmbient = onAmbientLevel((next) => {
      // A still sky is the same image at every ambient level: the level only
      // chooses an animation cadence. Repainting for it would break the one
      // promise reduced motion makes — that the atmosphere is not moving.
      if (next === level) return;
      level = next;
      if (reduced || motion.matches) return;
      refresh();
    });
    resize();
    return () => {
      cancelAnimationFrame(frame); clearActivation(); unsubscribe(); observer.disconnect(); window.clearInterval(clock);
      motion.removeEventListener('change', refresh); document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pointermove', follow);
      document.documentElement.removeEventListener('pointerleave', settle);
      stopAmbient();
    };
  }, [reduced, nightOnly]);
  // Nebulae, stars, planets and interaction pulses share one bounded canvas.
  return <canvas ref={canvas} className={className ?? 'dev-cosmic-field'} aria-hidden="true" />;
}
