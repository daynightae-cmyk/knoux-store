'use client';

import { useEffect, useRef } from 'react';
import { useStarfieldVisual } from './StoreStarfieldProvider';
import type { StoreStarfieldPhase } from '@/lib/build/generator-state';
import { paintPlanet } from '@/components/cosmic/planet';
import { listenAtmosphere } from '@/components/build/dev/living-atmosphere';
import { ambientLevel, onAmbientLevel, type AmbientLevel } from '@/lib/motion/ambient-director';
import { readKnouxColor } from '@/lib/knoux-runtime-colors';

/** One continuous night sky across routes; independent, slow stellar scintillation. */
export function StoreStarfield({ phase }: { phase?: StoreStarfieldPhase } = {}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const visual = useStarfieldVisual();
  const current = useRef(visual);
  const paint = useRef<(() => void) | null>(null);
  const activePhase = phase ?? visual.phase;
  useEffect(() => {
    current.current = { ...visual, phase: activePhase };
    // Static light may reflect a real state change, but never animates between events.
    if (!document.hidden && canvas.current?.clientWidth && canvas.current.clientHeight && matchMedia('(prefers-reduced-motion: reduce)').matches) paint.current?.();
  }, [visual, activePhase]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;
    const edgeColors = {
      blocked: readKnouxColor('--text-3', 0.035),
      active: readKnouxColor('--text-2', 0.075),
    };

    let seed = 719;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    // A stable bounded pool: resize and navigation never regenerate the sky.
    const stars = Array.from({ length: 240 }, () => ({
      x: random(), y: random(),
      radius: 0.4 + random() ** 3 * 1.1,
      brightness: 0.13 + random() * 0.31,
      period: 6 + random() * 14,
      phase: random() * Math.PI * 2,
      depth: 0.3 + random() * 0.7,
      warm: random() > 0.8,
    }));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let count = 0;
    let animation = 0;
    let elapsed = 0;
    let lastFrame = 0;
    let lastPaint = 0;
    let pulse: { time: number; x: number; y: number } | null = null;
    let interaction: { time: number; x: number; y: number } | null = null;
    let level: AmbientLevel = ambientLevel();
    let presented = false;

    /**
     * The halo around a bright star is the same radial falloff every time, in
     * one of four colours. Building a gradient per star per frame meant two
     * hundred gradient allocations a frame; the sprites below are built once
     * and drawn, which is the same picture for a fraction of the work.
     */
    const haloSprites = new Map<string, HTMLCanvasElement>();
    const spriteFor = (colour: string) => {
      const existing = haloSprites.get(colour);
      if (existing) return existing;
      const size = 32;
      const sprite = document.createElement('canvas');
      sprite.width = size;
      sprite.height = size;
      const paint = sprite.getContext('2d');
      if (paint) {
        const halo = paint.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        halo.addColorStop(0, `rgba(${colour}, 0.28)`);
        halo.addColorStop(1, `rgba(${colour}, 0)`);
        paint.fillStyle = halo;
        paint.fillRect(0, 0, size, size);
      }
      haloSprites.set(colour, sprite);
      return sprite;
    };

    const rememberPointer = (event: PointerEvent) => {
      interaction = { time: performance.now(), x: event.clientX, y: event.clientY };
    };
    const stopListening = listenAtmosphere((cue) => {
      if (cue !== 'confirm' || motion.matches || document.hidden || !width || !height) return;
      const now = performance.now();
      const point = interaction && now - interaction.time < 750 ? interaction : { x: width / 2, y: height * .4 };
      pulse = { time: elapsed, x: point.x, y: point.y };
    });
    document.addEventListener('pointerdown', rememberPointer, { capture: true, passive: true });

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const semantic = current.current;
      const age = pulse ? elapsed - pulse.time : Infinity;
      const burst = !motion.matches && age < 1.35 ? (1 - age / 1.35) ** 2 : 0;
      const reach = Math.min(width, 1000) * (.12 + Math.min(age, 1.35) * .17);
      if (semantic.phase === 'ambient') {
        const radius = Math.min(28, width * .035);
        const drift = motion.matches ? 0 : Math.sin(elapsed * .075) * 4;
        context.save();
        context.globalAlpha = .32;
        paintPlanet(context, width - radius * .65, height * .23 + drift, radius, [110, 116, 238], .82, true);
        if (width >= 700) paintPlanet(context, radius * .34, height * .76 - drift, radius * .66, [195, 76, 186], .72, false);
        context.restore();
      }
      const positions = new Map<string, { x: number; y: number }>();
      for (let index = 0; index < count; index++) {
        const star = stars[index];
        const phase = elapsed * Math.PI * 2 / star.period + star.phase;
        // Smooth independent dimming, with long quiet troughs and no hard flashes.
        const glow = ((Math.sin(phase) + 1) / 2) ** 2;
        let alpha = star.brightness * (0.07 + glow * 0.93);
        const drift = motion.matches ? 0 : Math.sin(elapsed * 0.045 + star.phase) * star.depth * 2;
        let x = star.x * width + drift;
        let y = star.y * height + drift * 0.45;
        // Ambient follows the original equations exactly. No extra stars are emitted.
        if (semantic.phase !== 'ambient') {
          const node = semantic.nodes[index];
          if (node && ['generating', 'planned', 'complete', 'blocked'].includes(semantic.phase)) {
            x = width * (0.2 + node.x / 100 * 0.6);
            y = height * (0.2 + node.y / 100 * 0.6);
            alpha = semantic.phase === 'blocked' ? Math.min(alpha, 0.12) : Math.max(alpha, 0.18);
            positions.set(node.id, { x, y });
          } else if (semantic.phase === 'resolving' && index < 8) {
            x += (width / 2 - x) * 0.08;
            y += (height / 2 - y) * 0.08;
          } else if (semantic.phase === 'routing' && index < 4) positions.set(String(index), { x, y });
        }
        const lift = pulse && burst ? Math.max(0, 1 - Math.hypot(x - pulse.x, y - pulse.y) / reach) * burst : 0;
        alpha = Math.min(.87, alpha + lift * .56);
        const colour = lift > .12 ? '207, 161, 255' : star.warm ? '251, 204, 226' : star.depth > .7 ? '190, 224, 255' : '222, 210, 252';
        if (star.radius > 1) {
          const reach = star.radius * 4;
          const sprite = spriteFor(colour);
          context.globalAlpha = alpha;
          context.drawImage(sprite, x - reach, y - reach, reach * 2, reach * 2);
          context.globalAlpha = 1;
        }
        context.fillStyle = `rgba(${colour}, ${alpha})`;
        context.beginPath();
        context.arc(x, y, star.radius, 0, Math.PI * 2);
        context.fill();
      }
      if (semantic.phase !== 'ambient') {
        const edges = semantic.phase === 'routing' ? [{ from: '0', to: '1' }, { from: '1', to: '2' }] : semantic.edges;
        context.strokeStyle = semantic.phase === 'blocked' ? edgeColors.blocked : edgeColors.active;
        context.lineWidth = 0.6;
        for (const edge of edges) {
          const from = positions.get(edge.from), to = positions.get(edge.to);
          if (!from || !to) continue;
          context.beginPath(); context.moveTo(from.x, from.y);
          context.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - 16, to.x, to.y);
          context.stroke();
        }
      }
      if (element.dataset.paintedPhase !== semantic.phase) element.dataset.paintedPhase = semantic.phase;
      if (motion.matches) element.dataset.staticPaintCount = String(Number(element.dataset.staticPaintCount ?? 0) + 1);
    };
    paint.current = draw;

    const tick = (time: number) => {
      // Respect the current preference even before a queued change event arrives.
      if (document.hidden || motion.matches) { sync(); return; }
      if (lastFrame) elapsed += Math.min(time - lastFrame, 100) / 1000;
      lastFrame = time;
      // Slow light needs only a few paints per second; no React renders in the
      // loop. A host that has been measured as tight gets fewer still — the
      // sky thins and slows, but it is never deleted by a measurement.
      const cadence = level === 'still' ? 8 : level === 'calm' ? 15 : 24;
      if (time - lastPaint >= 1000 / cadence) { draw(); lastPaint = time; }
      animation = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(animation);
      lastFrame = 0;
      lastPaint = 0;
      if (document.hidden || !width || !height) { element.dataset.motion = 'paused'; return; }
      const still = motion.matches;
      // The page's own first frame comes first. The sky is a full-viewport
      // canvas; painting it while the page is still assembling itself means
      // the compositor cannot present the page until the sky is ready, which
      // is exactly what a visitor experiences as a page that hangs and then
      // arrives.
      if (!still && !presented) {
        element.dataset.motion = 'waiting';
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (document.hidden) return;
          presented = true;
          sync();
        }));
        return;
      }
      draw();
      element.dataset.motion = still ? 'static' : 'animated';
      if (!still) animation = requestAnimationFrame(tick);
    };
    const resize = () => {
      const nextWidth = element.clientWidth, nextHeight = element.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      if (count && nextWidth === width && nextHeight === height && element.width === Math.round(nextWidth * dpr) && element.height === Math.round(nextHeight * dpr)) return;
      width = nextWidth;
      height = nextHeight;
      // The sky thins out as the host tightens: the composition is the same
      // sky, with fewer stars in it.
      const density = level === 'calm' ? 0.55 : level === 'still' ? 0.3 : 1;
      count = Math.min(stars.length, Math.max(40, Math.round((width * height / 10000) * density)));
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      sync();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    const stopAmbient = onAmbientLevel((next) => {
      level = next;
      resize();
      sync();
    });
    resize();
    return () => {
      paint.current = null;
      cancelAnimationFrame(animation);
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      document.removeEventListener('pointerdown', rememberPointer, true);
      stopAmbient();
      stopListening();
    };
  }, []);

  return <canvas ref={canvas} className="store-starfield" data-starfield-phase={activePhase} data-source-nodes={visual.nodes.length} aria-hidden="true" />;
}
