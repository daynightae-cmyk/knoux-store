'use client';

import { useEffect, useId, useRef } from 'react';
import { buildMarkSamples, MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { readKnouxColor } from '@/lib/knoux-runtime-colors';
import styles from './knoux-living-signature.module.css';

export type KnouxLivingSignatureState = 'forming' | 'living' | 'held' | 'still' | 'gate';
export type KnouxLivingSignatureVariant = 'hero' | 'boot' | 'inline';

const TAU = Math.PI * 2;
const FORM_MS = 1250;
const GATE_MS = 520;
const POINTER_RADIUS = 130;
const EMBER_COUNT = 16;

/**
 * Deterministic PRNG inherited from the retired arrival wordmark: the spark
 * field must paint identically on every load and never disagree with SSR.
 */
function mulberry32(seed: number): () => number {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Ember = { x: number; size: number; alpha: number; phase: number; speed: number; travel: number; sway: number; violet: boolean };

function buildEmbers(): Ember[] {
  const random = mulberry32(0x4b4e4f58 + 37);
  return Array.from({ length: EMBER_COUNT }, () => ({
    x: 0.08 + random() * 0.84,
    size: 0.7 + random() * 1.6,
    alpha: 0.12 + random() * 0.22,
    phase: random() * TAU,
    speed: 0.05 + random() * 0.09,
    travel: 0.3 + random() * 0.34,
    sway: 3 + random() * 9,
    violet: random() < 0.5,
  }));
}

/**
 * Draw size per variant. The canonical sample sizes are world units, so the
 * same pool reads as dust on the 48px runtime mark and as a luminous body on
 * the 160px hero mark; without this the hero silhouette stays a faint smear.
 */
const SIZE_FACTOR: Record<KnouxLivingSignatureVariant, number> = { hero: 1.05, boot: 1, inline: 1.5 };

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function easeOut(value: number) {
  const inverse = 1 - clamp01(value);
  return 1 - inverse * inverse * inverse;
}

function particleBudget(variant: KnouxLivingSignatureVariant, viewportWidth: number, cores: number) {
  const base = variant === 'hero' ? 1500 : variant === 'boot' ? 1050 : 260;
  const mobileScale = viewportWidth < 700 ? 0.58 : viewportWidth < 1100 ? 0.8 : 1;
  const deviceScale = cores > 0 && cores <= 4 ? 0.68 : 1;
  return Math.max(variant === 'inline' ? 120 : 320, Math.round(base * mobileScale * deviceScale));
}

/**
 * The canonical KNOUX geometry as a small, bounded identity engine.
 *
 * The SVG is the permanent geometric authority and the canvas only routes the
 * deterministic samples produced by `knouxMark.ts`. Static states paint once;
 * hidden/off-screen instances own no animation frame. `gate` is an explicit
 * visual request, never a runtime/session status, and completes only once.
 */
export function KnouxLivingSignature({
  state = 'living',
  variant = 'hero',
  className = '',
  reflect = false,
  onGateEnd,
}: Readonly<{
  state?: KnouxLivingSignatureState;
  variant?: KnouxLivingSignatureVariant;
  className?: string;
  /** A static mirrored copy on the glossy floor below; landing only. */
  reflect?: boolean;
  onGateEnd?: () => void;
}>) {
  const host = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gateCallback = useRef(onGateEnd);
  const gradientId = useId();

  useEffect(() => {
    gateCallback.current = onGateEnd;
  }, [onGateEnd]);

  useEffect(() => {
    const element = canvas.current;
    const root = host.current;
    const context = element?.getContext('2d');
    if (!element || !root || !context) {
      if (root) root.dataset.loop = 'unavailable';
      // A missing canvas must not strand an arrival gate behind its animation.
      if (state === 'gate') {
        if (root) {
          root.dataset.gate = 'ended';
          root.dataset.gateCompletions = '1';
        }
        gateCallback.current?.();
      }
      return;
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const colors = {
      held: readKnouxColor('--text-3'),
      violet: readKnouxColor('--brand'),
      neutral: readKnouxColor('--text-1'),
      heldShadow: readKnouxColor('--text-3', 0.42),
      shadow: readKnouxColor('--brand', 0.78),
    };
    const cores = navigator.hardwareConcurrency || 8;
    const samples = buildMarkSamples(particleBudget(variant, window.innerWidth, cores));
    // The retired wordmark's pointer yield and lifting sparks live on here,
    // bounded to the animated landing hero: static states never read them.
    const embers = variant === 'hero' && state === 'living' ? buildEmbers() : [];
    const pointer = { x: -9999, y: -9999, active: false };
    const startedAt = performance.now();
    let width = 1;
    let height = 1;
    let scale = 1;
    let frame = 0;
    let gateTimer = 0;
    let visible = true;
    let gateEnded = false;
    let paints = 0;

    root.dataset.particles = String(samples.length);
    root.dataset.gate = state === 'gate' ? 'running' : 'idle';
    root.dataset.gateCompletions = '0';

    const endGate = () => {
      if (gateEnded) return;
      gateEnded = true;
      window.clearTimeout(gateTimer);
      cancelAnimationFrame(frame);
      root.dataset.gate = 'ended';
      root.dataset.gateCompletions = '1';
      root.dataset.loop = 'stable';
      gateCallback.current?.();
    };

    // Completion is a state contract, not a paint contract. Collapsing the
    // overlay can stop canvas frames before the final paint, so the one-shot
    // callback has its own non-rendering timer and remains exactly-once.
    if (state === 'gate') gateTimer = window.setTimeout(endGate, motion.matches ? 0 : GATE_MS);

    const draw = (now: number) => {
      frame = 0;
      if (document.hidden || !visible || element.offsetParent === null) {
        root.dataset.loop = 'paused';
        return;
      }

      const reduced = motion.matches || state === 'still';
      const held = state === 'held';
      const staticFrame = reduced || held;
      // `held` is a state signal rather than a motion mode: a blocked or
      // unauthenticated surface stays muted whether or not motion is reduced,
      // so reduced motion only replaces the animated states with `still`.
      const effectiveState = reduced && !held ? 'still' : state;
      const interactive = variant === 'hero' && state === 'living' && !staticFrame;
      root.dataset.pointer = interactive ? 'reactive' : 'off';
      root.dataset.embers = String(interactive ? embers.length : 0);
      const elapsed = Math.max(0, now - startedAt);
      const formation = state === 'forming' && !staticFrame ? clamp01(elapsed / FORM_MS) : 1;
      const gateway = state === 'gate' && !staticFrame ? clamp01(elapsed / GATE_MS) : state === 'gate' ? 1 : 0;
      const gatewayEase = easeOut(gateway);
      const centerX = width / 2;
      const centerY = height / 2;

      root.dataset.state = effectiveState;
      root.dataset.motion = staticFrame ? 'stable' : 'animated';
      context.clearRect(0, 0, width, height);
      context.save();
      // A per-particle shadow is the most expensive part of the frame, so the
      // blur stays small and the bloom is carried by the container's filter.
      context.shadowBlur = variant === 'inline' ? 3 : 6;
      context.shadowColor = held ? colors.heldShadow : colors.shadow;

      for (let index = 0; index < samples.length; index += 1) {
        const particle = samples[index];
        const phase = particle.random * TAU + (index % 3) * (TAU / 3);
        const targetX = centerX + particle.x * scale;
        const targetY = centerY - particle.y * scale;
        const delay = particle.delay * 0.3;
        const local = staticFrame ? 1 : clamp01((formation - delay) / Math.max(0.01, 1 - delay));
        const assembled = easeOut(local);
        const orbitX = centerX + Math.cos(phase + local * 1.35) * width * (0.34 + particle.random * 0.12);
        const orbitY = centerY + Math.sin(phase + local * 1.1) * height * (0.32 + particle.random * 0.1);
        const living = staticFrame || state === 'forming' || state === 'gate' ? 0 : Math.sin(now * 0.00085 + particle.random * 9) * (variant === 'inline' ? 0.12 : 0.55);
        const contourPulse = staticFrame ? 1 : 1 + Math.sin(now * 0.0012 + particle.random * 5) * 0.08 * particle.contour;
        let x = orbitX + (targetX - orbitX) * assembled + living;
        let y = orbitY + (targetY - orbitY) * assembled + Math.sin(local * Math.PI) * particle.curve * height * 0.055 + living * 0.55;

        if (gateway > 0) {
          x += (centerX - x) * gatewayEase;
          y += (centerY - y) * gatewayEase;
        }

        // The wordmark's pointer yield: motes step aside for the cursor with a
        // quadratic falloff, then return home on the next frame's assembly.
        if (interactive && pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0.01 && distance < POINTER_RADIUS) {
            const push = (1 - distance / POINTER_RADIUS) ** 2 * 26;
            x += (dx / distance) * push;
            y += (dy / distance) * push;
          }
        }

        const alpha = (held ? 0.38 : 0.28 + particle.glow * 0.68) * (1 - gatewayEase);
        if (alpha <= 0.005) continue;
        const size = Math.max(0.6, particle.size * scale * SIZE_FACTOR[variant] * contourPulse);
        context.globalAlpha = alpha;
        context.fillStyle = held ? colors.held : particle.violet ? colors.violet : colors.neutral;
        context.fillRect(x - size / 2, y - size / 2, size, size);
      }

      // Lifting sparks off the floor band, each on its own seeded loop. They
      // ride the same frame as the motes, so no extra animation loop exists.
      if (interactive) {
        const seconds = elapsed / 1000;
        for (const ember of embers) {
          const progress = (seconds * ember.speed + ember.phase) % 1;
          const alpha = Math.sin(Math.PI * progress) * ember.alpha;
          if (alpha <= 0.008) continue;
          const x = width * ember.x + Math.sin(seconds * 0.42 + ember.phase) * ember.sway;
          const y = height * (0.92 - progress * ember.travel);
          const size = ember.size * 2.2;
          context.globalAlpha = alpha;
          context.fillStyle = ember.violet ? colors.violet : colors.neutral;
          context.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
      context.restore();
      context.globalAlpha = 1;
      root.dataset.paints = String(++paints);

      if (state === 'gate' && gateway >= 1) endGate();
      const animateFormation = state === 'forming' && formation < 1;
      const animateGate = state === 'gate' && gateway < 1;
      const animateLiving = state === 'living';
      if (!staticFrame && (animateFormation || animateGate || animateLiving)) {
        root.dataset.loop = 'running';
        frame = requestAnimationFrame(draw);
      } else {
        root.dataset.loop = 'stable';
      }
    };

    const resize = () => {
      width = Math.max(1, element.clientWidth);
      height = Math.max(1, element.clientHeight);
      scale = Math.min(width / 3.12, height / 5) * 0.82;
      const ratio = Math.min(window.devicePixelRatio || 1, cores <= 4 ? 1.25 : 1.6);
      const pixelWidth = Math.max(1, Math.round(width * ratio));
      const pixelHeight = Math.max(1, Math.round(height * ratio));
      if (element.width !== pixelWidth || element.height !== pixelHeight) {
        element.width = pixelWidth;
        element.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };

    const wake = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (document.hidden || !visible) {
        root.dataset.loop = 'paused';
        return;
      }
      frame = requestAnimationFrame(draw);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const size = new ResizeObserver(resize);
    visibility.observe(element);
    size.observe(element);
    document.addEventListener('visibilitychange', wake);
    motion.addEventListener('change', wake);

    const onPointerMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = pointer.x > -40 && pointer.y > -40 && pointer.x < width + 40 && pointer.y < height + 40;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    if (variant === 'hero' && state === 'living') {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }
    resize();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(gateTimer);
      visibility.disconnect();
      size.disconnect();
      document.removeEventListener('visibilitychange', wake);
      motion.removeEventListener('change', wake);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      root.dataset.loop = 'stopped';
    };
  }, [state, variant]);

  return (
    <span
      ref={host}
      className={`${styles.signature} ${styles[variant]} ${className}`}
      data-living-signature
      data-state={state}
      data-variant={variant}
      aria-hidden="true"
    >
      <span className={styles.orbitPrimary} />
      <span className={styles.orbitSecondary} />
      <span className={styles.satellite} />
      <svg className={styles.mark} viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`} focusable="false">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--text-1)" />
            <stop offset="0.48" stopColor="var(--text-2)" />
            <stop offset="1" stopColor="var(--brand)" />
          </linearGradient>
        </defs>
        {MARK_PATHS.map((path) => (
          <path key={path.id} d={path.d} fill={`url(#${gradientId})`} />
        ))}
      </svg>
      {reflect ? (
        <svg
          className={styles.reflection}
          data-signature-reflection=""
          viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id={`${gradientId}r`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--text-1)" />
              <stop offset="0.48" stopColor="var(--text-2)" />
              <stop offset="1" stopColor="var(--brand)" />
            </linearGradient>
          </defs>
          {MARK_PATHS.map((path) => (
            <path key={path.id} d={path.d} fill={`url(#${gradientId}r)`} />
          ))}
        </svg>
      ) : null}
      <canvas ref={canvas} className={styles.canvas} />
      <span className={styles.aperture} />
    </span>
  );
}
