'use client';

import { useEffect, useId, useRef } from 'react';
import { buildMarkSamples, MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import styles from './knoux-living-signature.module.css';

export type KnouxLivingSignatureState = 'forming' | 'living' | 'held' | 'still' | 'gate';
export type KnouxLivingSignatureVariant = 'hero' | 'boot' | 'inline';

const TAU = Math.PI * 2;
const FORM_MS = 1250;
const GATE_MS = 520;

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
  onGateEnd,
}: Readonly<{
  state?: KnouxLivingSignatureState;
  variant?: KnouxLivingSignatureVariant;
  className?: string;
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
    const cores = navigator.hardwareConcurrency || 8;
    const samples = buildMarkSamples(particleBudget(variant, window.innerWidth, cores));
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
      context.shadowColor = held ? 'rgba(177,164,190,.42)' : 'rgba(185,125,255,.78)';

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

        const alpha = (held ? 0.38 : 0.28 + particle.glow * 0.68) * (1 - gatewayEase);
        if (alpha <= 0.005) continue;
        const size = Math.max(0.6, particle.size * scale * SIZE_FACTOR[variant] * contourPulse);
        context.globalAlpha = alpha;
        context.fillStyle = held ? '#b6acbd' : particle.violet ? '#c68aff' : '#f7f0ff';
        context.fillRect(x - size / 2, y - size / 2, size, size);
      }
      context.restore();
      context.globalAlpha = 1;
      root.dataset.paints = String(++paints);

      if (state === 'gate' && gateway >= 1) endGate();
      if (!staticFrame && gateway < 1) {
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
    resize();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(gateTimer);
      visibility.disconnect();
      size.disconnect();
      document.removeEventListener('visibilitychange', wake);
      motion.removeEventListener('change', wake);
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
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.48" stopColor="#e3d2ff" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        {MARK_PATHS.map((path) => (
          <path key={path.id} d={path.d} fill={`url(#${gradientId})`} />
        ))}
      </svg>
      <canvas ref={canvas} className={styles.canvas} />
      <span className={styles.aperture} />
    </span>
  );
}
