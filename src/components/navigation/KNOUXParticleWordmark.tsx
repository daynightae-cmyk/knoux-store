'use client';

import { useEffect, useRef } from 'react';
import {
  assemblyAt,
  clamp01,
  dissolutionAt,
  particleBudget,
  seededRandom,
  smoothstep,
} from '@/lib/navigation/particle-wordmark';
import { SIGNATURE_TIMINGS } from '@/lib/navigation/signature-transition';
import { readKnouxColor, readKnouxRgb } from '@/lib/knoux-runtime-colors';
import styles from './KNOUXSignatureTransition.module.css';

type Particle = {
  tx: number;
  ty: number;
  ox: number;
  oy: number;
  x: number;
  vx: number;
  vy: number;
  size: number;
  seed: number;
  violet: boolean;
};

type WordmarkPalette = {
  ivory: string;
  violet: string;
  mask: string;
  sweepEdge: string;
  sweepBrand: string;
  sweepCore: string;
  sweepSoft: string;
};

type Scene = {
  palette: WordmarkPalette;
  width: number;
  height: number;
  ratio: number;
  mask: HTMLCanvasElement;
  layer: HTMLCanvasElement;
  maskX: number;
  maskY: number;
  particles: Particle[];
  ambient: { x: number; y: number; size: number; seed: number }[];
};

const WORDMARK = 'KNOUX';
const PERIOD = '.';

function fontFor(size: number): string {
  // The production wordmark uses the same Arial/Helvetica voice and weight as
  // the approved Home identity. Geometry is sampled from that exact rendering;
  // no replacement SVG, generated logo or distorted asset is introduced.
  return `600 ${size}px Arial, Helvetica, sans-serif`;
}

function setLetterSpacing(context: CanvasRenderingContext2D, size: number) {
  const spaced = context as CanvasRenderingContext2D & { letterSpacing?: string };
  if ('letterSpacing' in spaced) spaced.letterSpacing = `${-size * 0.075}px`;
}

function createScene(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, palette: WordmarkPalette): Scene {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  const cores = navigator.hardwareConcurrency || 8;
  const ratio = Math.min(window.devicePixelRatio || 1, cores <= 4 ? 1.25 : 1.6);
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const mask = document.createElement('canvas');
  const layer = document.createElement('canvas');
  const paint = mask.getContext('2d', { willReadFrequently: true });
  if (!paint) {
    return { palette, width, height, ratio, mask, layer, maskX: 0, maskY: 0, particles: [], ambient: [] };
  }

  const targetWidth = Math.min(width * (width < 600 ? 0.82 : 0.66), 880);
  let fontSize = 160;
  paint.font = fontFor(fontSize);
  setLetterSpacing(paint, fontSize);
  const initialWidth = paint.measureText(`${WORDMARK}${PERIOD}`).width || targetWidth;
  fontSize = Math.max(42, Math.min(190, fontSize * (targetWidth / initialWidth)));
  paint.font = fontFor(fontSize);
  setLetterSpacing(paint, fontSize);
  const measuredWidth = paint.measureText(`${WORDMARK}${PERIOD}`).width;
  mask.width = Math.max(1, Math.ceil(measuredWidth + 32));
  mask.height = Math.max(1, Math.ceil(fontSize * 1.34));
  layer.width = mask.width;
  layer.height = mask.height;

  // Canvas state resets on resize, so restore the production typography.
  paint.font = fontFor(fontSize);
  setLetterSpacing(paint, fontSize);
  paint.textBaseline = 'alphabetic';
  const textX = 16;
  const textY = Math.round(mask.height * 0.75);
  paint.fillStyle = palette.ivory;
  paint.fillText(WORDMARK, textX, textY);
  const lettersWidth = paint.measureText(WORDMARK).width;
  paint.fillStyle = palette.violet;
  paint.fillText(PERIOD, textX + lettersWidth, textY);

  const pixels = paint.getImageData(0, 0, mask.width, mask.height).data;
  const stride = width < 600 ? 3 : 4;
  const candidates: { x: number; y: number; violet: boolean }[] = [];
  for (let y = 0; y < mask.height; y += stride) {
    for (let x = 0; x < mask.width; x += stride) {
      const offset = (y * mask.width + x) * 4;
      if (pixels[offset + 3] < 96) continue;
      candidates.push({
        x,
        y,
        violet: pixels[offset] > 130 && pixels[offset + 2] > 180 && pixels[offset] / Math.max(1, pixels[offset + 1]) > 1.5,
      });
    }
  }

  const random = seededRandom(0x4b4e4f5558);
  const budget = Math.min(candidates.length, particleBudget(width, cores));
  const step = candidates.length / Math.max(1, budget);
  const maskX = (width - mask.width) / 2;
  const maskY = height * 0.47 - mask.height / 2;
  const particles: Particle[] = [];
  for (let index = 0; index < budget; index += 1) {
    const point = candidates[Math.min(candidates.length - 1, Math.floor(index * step))];
    const seed = random();
    const tx = maskX + point.x + (random() - 0.5) * 0.7;
    const ty = maskY + point.y + (random() - 0.5) * 0.7;
    const x = point.x / mask.width;
    particles.push({
      tx,
      ty,
      ox: tx - 100 - random() * 260 - x * 120,
      oy: ty + (random() - 0.5) * 190,
      x,
      vx: 75 + random() * 230 + x * 85,
      vy: (random() - 0.5) * 180,
      size: 0.55 + random() * 1.5,
      seed,
      violet: point.violet || random() > 0.88,
    });
  }

  const ambient = Array.from({ length: width < 600 ? 34 : 68 }, () => ({
    x: random() * width,
    y: random() * height,
    size: 0.35 + random() * 1.15,
    seed: random() * Math.PI * 2,
  }));
  return { palette, width, height, ratio, mask, layer, maskX, maskY, particles, ambient };
}

function paintWordmark(
  context: CanvasRenderingContext2D,
  scene: Scene,
  assembly: number,
  dissolution: number,
  reveal: number,
) {
  const { mask, layer, maskX, maskY } = scene;
  if (!mask.width || !mask.height) return;
  const paint = layer.getContext('2d');
  if (!paint) return;

  // Compose the authentic glyph mask once per frame, then cut the moving
  // reveal/dissolution profile with a multi-stop alpha gradient. Overlapping
  // per-slice draws left visible seams across large letters; a single masked
  // layer keeps every stroke continuous at any DPI.
  paint.clearRect(0, 0, mask.width, mask.height);
  paint.globalCompositeOperation = 'source-over';
  paint.globalAlpha = 1;
  paint.drawImage(mask, 0, 0);

  const stops = 64;
  const profile = paint.createLinearGradient(0, 0, mask.width, 0);
  for (let index = 0; index <= stops; index += 1) {
    const x = index / stops;
    const alpha = assemblyAt(x, assembly) * (1 - dissolutionAt(x, dissolution));
    profile.addColorStop(x, `rgba(${scene.palette.mask}, ${alpha.toFixed(4)})`);
  }
  paint.globalCompositeOperation = 'destination-in';
  paint.fillStyle = profile;
  paint.fillRect(0, 0, mask.width, mask.height);
  paint.globalCompositeOperation = 'source-over';

  context.globalAlpha = reveal;
  context.drawImage(layer, maskX, maskY);
  context.globalAlpha = 1;
}

export function KNOUXParticleWordmark({
  visibleAt,
  revealAt,
}: Readonly<{ visibleAt: number; revealAt: number | null }>) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const revealReference = useRef(revealAt);
  useEffect(() => {
    revealReference.current = revealAt;
    // A throttled or suspended paint loop (hidden tab, slow compositor
    // readback) must not leave the semantic phase behind the real state.
    // Once the destination is ready the identity is dissolving, whether or
    // not the next animation frame has been produced yet.
    if (revealAt !== null && host.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      host.current.dataset.motionPhase = 'dissolution';
    }
  }, [revealAt]);

  useEffect(() => {
    const element = canvas.current;
    const root = host.current;
    const context = element?.getContext('2d');
    if (!element || !root || !context) {
      if (root) root.dataset.canvas = 'unavailable';
      return;
    }

    root.dataset.canvas = 'available';
    const palette: WordmarkPalette = {
      ivory: readKnouxColor('--text-1'),
      violet: readKnouxColor('--brand'),
      mask: readKnouxRgb('--bg-0').join(','),
      sweepEdge: readKnouxColor('--brand', 0),
      sweepBrand: readKnouxColor('--brand', 0.08),
      sweepCore: readKnouxColor('--text-1', 0.34),
      sweepSoft: readKnouxColor('--brand', 0.1),
    };
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scene = createScene(element, context, palette);
    let frame = 0;
    let frames = 0;
    let lastPaint = 0;
    let stopped = false;
    let phase = '';
    let phaseIndex = -1;
    // The choreography the overlay promises, in paint order. A slow mount or a
    // stalled frame may run the clock past a beat, but the semantic phase must
    // still advance one beat per painted frame instead of skipping it.
    const orderedPhases = ['reveal', 'assembly', 'hold'] as const;
    root.dataset.particleCount = String(scene.particles.length);
    root.dataset.reduced = String(motion.matches);

    const draw = (time: number) => {
      const reduced = motion.matches;
      const elapsed = Math.max(0, time - visibleAt);
      const reveal = reduced ? 1 : smoothstep(elapsed / 120);
      const assembly = reduced ? 1 : clamp01((elapsed - SIGNATURE_TIMINGS.assemblyLead) / SIGNATURE_TIMINGS.assembly);
      const dissolution = revealReference.current === null
        ? 0
        : reduced
          ? 0
          : clamp01((time - revealReference.current) / SIGNATURE_TIMINGS.dissolve);
      const targetPhase = reduced
        ? 'reduced'
        : revealReference.current !== null
          ? 'dissolution'
          : elapsed < 180
            ? 'reveal'
            : assembly < 1
              ? 'assembly'
              : 'hold';
      // Dissolution and reduced motion are terminal and apply immediately.
      // reveal → assembly → hold advances at most one beat per painted frame,
      // so a slow mount (first draw after 180ms) or a long frame cannot skip
      // the reveal or assembly beat the choreography promises.
      let nextPhase: string = targetPhase;
      if (!reduced && revealReference.current === null) {
        const targetIndex = Math.max(0, orderedPhases.indexOf(targetPhase as (typeof orderedPhases)[number]));
        nextPhase = orderedPhases[Math.min(targetIndex, phaseIndex + 1)];
      }
      if (phase !== nextPhase) {
        phase = nextPhase;
        root.dataset.motionPhase = phase;
        const paintedIndex = orderedPhases.indexOf(phase as (typeof orderedPhases)[number]);
        if (paintedIndex >= 0) phaseIndex = paintedIndex;
      }

      context.clearRect(0, 0, scene.width, scene.height);
      if (reduced) {
        paintWordmark(context, scene, 1, 0, 1);
        root.dataset.frameCount = '0';
        return;
      }

      // Fine ambient light: deterministic, bounded and intentionally sparse.
      for (const star of scene.ambient) {
        const drift = Math.sin(time * 0.00022 + star.seed) * 5;
        const alpha = (0.09 + (Math.sin(time * 0.0007 + star.seed) + 1) * 0.055) * reveal * (1 - dissolution);
        context.globalAlpha = alpha;
        context.fillStyle = star.seed > Math.PI ? scene.palette.violet : scene.palette.ivory;
        context.fillRect(star.x + drift, star.y + drift * 0.35, star.size, star.size);
      }

      paintWordmark(context, scene, assembly, dissolution, reveal);
      context.globalCompositeOperation = 'screen';
      for (let index = 0; index < scene.particles.length; index += 1) {
        const particle = scene.particles[index];
        const gathered = assemblyAt(particle.x, assembly);
        const dispersed = dissolutionAt(particle.x, dissolution);
        const inverse = 1 - gathered;
        const breathe = gathered * (1 - dispersed);
        let x = particle.ox * inverse + particle.tx * gathered;
        let y = particle.oy * inverse + particle.ty * gathered;
        x += Math.sin(time * 0.0011 + particle.seed * 19) * inverse * 18;
        y += Math.cos(time * 0.0009 + particle.seed * 23) * inverse * 14;
        x += Math.sin(time * 0.0014 + particle.seed * 31) * 0.65 * breathe;
        y += Math.cos(time * 0.0012 + particle.seed * 37) * 0.55 * breathe;
        x += particle.vx * dispersed * 0.72 + dispersed * dispersed * 95;
        y += particle.vy * dispersed * 0.68 - Math.sin(dispersed * Math.PI) * 24;
        const alpha = gathered * (1 - dispersed) * reveal * (0.38 + particle.seed * 0.58);
        if (alpha < 0.01) continue;
        context.globalAlpha = Math.min(0.95, alpha);
        context.fillStyle = particle.violet ? scene.palette.violet : scene.palette.ivory;
        const size = particle.size * (0.72 + gathered * 0.38);
        context.fillRect(x, y, size, size);

        // A small, controlled subset becomes a sparkle; never the whole field.
        if (index % 41 === 0 && gathered > 0.82 && dispersed < 0.3) {
          const sparkle = Math.max(0, Math.sin(time * 0.0022 + particle.seed * 40)) * (1 - dispersed);
          if (sparkle > 0.72) {
            context.globalAlpha = sparkle * 0.55;
            context.fillRect(x - 3, y, 7, 0.65);
            context.fillRect(x, y - 3, 0.65, 7);
          }
        }
      }

      // The light sweep shares the wordmark's left-to-right direction. Its
      // envelope peaks mid-assembly and is gone before the hold beat, so it
      // grazes the type instead of leaving a bright seam at the right edge.
      const sweepEnvelope = Math.sin(Math.PI * clamp01(assembly)) * (1 - dissolution) * reveal;
      if (sweepEnvelope > 0.012) {
        const sweep = clamp01(assembly * 1.12);
        const sweepX = scene.maskX - 46 + sweep * (scene.mask.width + 92);
        const gradient = context.createLinearGradient(sweepX - 46, 0, sweepX + 46, 0);
        gradient.addColorStop(0, scene.palette.sweepEdge);
        gradient.addColorStop(0.42, scene.palette.sweepBrand);
        gradient.addColorStop(0.52, scene.palette.sweepCore);
        gradient.addColorStop(0.62, scene.palette.sweepSoft);
        gradient.addColorStop(1, scene.palette.sweepEdge);
        context.globalAlpha = sweepEnvelope;
        context.fillStyle = gradient;
        context.fillRect(sweepX - 46, scene.maskY - 18, 92, scene.mask.height + 36);
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
      frames += 1;
      if (frames % 8 === 0) root.dataset.frameCount = String(frames);
    };

    const tick = (time: number) => {
      if (stopped || motion.matches || document.hidden) return;
      const cadence = scene.width < 600 ? 1000 / 30 : 1000 / 45;
      if (time - lastPaint >= cadence) {
        draw(time);
        lastPaint = time;
      }
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      root.dataset.reduced = String(motion.matches);
      if (document.hidden) return;
      if (motion.matches) {
        draw(performance.now());
        return;
      }
      lastPaint = 0;
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      scene.mask.width = 1;
      scene.mask.height = 1;
      scene = createScene(element, context, palette);
      root.dataset.particleCount = String(scene.particles.length);
      lastPaint = 0;
      draw(performance.now());
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      scene.mask.width = 1;
      scene.mask.height = 1;
      element.width = 1;
      element.height = 1;
    };
  }, [visibleAt]);

  return (
    <div ref={host} className={styles.particleWordmark} data-knoux-particle-wordmark aria-hidden="true">
      <div className={styles.wordmarkFallback}>
        KNOUX<span>.</span>
      </div>
      <canvas ref={canvas} className={styles.particleCanvas} />
    </div>
  );
}
