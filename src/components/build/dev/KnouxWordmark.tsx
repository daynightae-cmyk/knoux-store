'use client';

/**
 * KnouxWordmark — the live letterform of the /build arrival.
 *
 * The word is painted twice from one measured layout:
 *
 *   • a crisp, faceted gradient letterform with a violet bloom, and
 *   • a field of ~2k motes sampled from the same glyph pixels.
 *
 * The solid layer dissolves toward the left through a linear alpha mask, so
 * the motes carry the K/N silhouette while the right side of the word stays
 * sharp. A faint, blurred mirror is painted into the glossy floor beneath.
 *
 * Motion is physical rather than decorative. Motes spiral in from the nebula
 * on first paint, then breathe around their home pixels, drift on a slow
 * current and yield to the pointer. A handful of luminous droplets rise out
 * of the dissolve and recycle, like sparks lifting off the letters.
 *
 * Everything is deterministic (seeded), DPR-aware and cached: the letterform,
 * its bloom, the floor and the reflection are rendered once per resize and
 * blitted per frame; only the motes move. Reduced motion paints the same
 * composition exactly once and stops the loop, so the page stays still without
 * losing the design.
 */

import { useEffect, useRef } from 'react';
import s from './knoux-wordmark.module.css';

const WORD = 'KNOUX';
const FONT_FAMILY = '"Arial Black", "Arial Bold", Arial, sans-serif';
const SEED = 0x4b4e4f58;
const FONT_WEIGHT = 900;

type Tone = 0 | 1 | 2;

type Mote = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  tone: Tone;
  delay: number;
  phase: number;
  drift: number;
  ratio: number;
  startX: number;
  startY: number;
};

type Droplet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  tone: Tone;
  sway: number;
  life: number;
  span: number;
};

type Ember = {
  x: number;
  baseY: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  sway: number;
  travel: number;
};

type Layer = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D };

type Layout = {
  static: Layer;
  motes: Mote[];
  droplets: Droplet[];
  embers: Ember[];
};

type SpacedContext = CanvasRenderingContext2D & { letterSpacing?: string };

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

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function applyFont(ctx: CanvasRenderingContext2D, size: number): number {
  ctx.font = `${FONT_WEIGHT} ${size}px ${FONT_FAMILY}`;
  const spaced = ctx as SpacedContext;
  if ('letterSpacing' in ctx) spaced.letterSpacing = `${(-0.038 * size).toFixed(2)}px`;
  return ctx.measureText(WORD).width;
}

function makeLayer(width: number, height: number, dpr: number): Layer {
  const layer = document.createElement('canvas');
  layer.width = Math.max(1, Math.round(width * dpr));
  layer.height = Math.max(1, Math.round(height * dpr));
  const ctx = layer.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas: layer, ctx };
}

function makeSprite(inner: string, outer: string): HTMLCanvasElement {
  const size = 32;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext('2d');
  if (!ctx) return sprite;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  gradient.addColorStop(0.18, inner);
  gradient.addColorStop(0.52, outer);
  gradient.addColorStop(1, 'rgba(88, 28, 135, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

export function KnouxWordmark() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const hostEl = canvasEl?.parentElement;
    const ctxEl = canvasEl?.getContext('2d');
    if (!canvasEl || !hostEl || !ctxEl) return;
    const canvasNode: HTMLCanvasElement = canvasEl;
    const hostNode: HTMLElement = hostEl;
    const ctx: CanvasRenderingContext2D = ctxEl;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const sprites = [
      makeSprite('rgba(248, 242, 255, 0.9)', 'rgba(216, 180, 254, 0.3)'),
      makeSprite('rgba(236, 220, 255, 0.86)', 'rgba(168, 85, 247, 0.32)'),
      makeSprite('rgba(206, 156, 255, 0.8)', 'rgba(124, 58, 237, 0.34)'),
    ];

    let reduce = reduceQuery.matches;
    let disposed = false;
    let raf = 0;
    let last = 0;
    let start = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let layout: Layout | null = null;
    let rebuildFrame = 0;
    let settleTimer = 0;
    let builtWidth = 0;
    let builtHeight = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    function buildLayout(): Layout {
      const probe = document.createElement('canvas').getContext('2d');
      if (!probe) throw new Error('Canvas 2D context unavailable');

      dpr = clamp(window.devicePixelRatio || 1, 1, 2);
      canvasNode.width = Math.max(1, Math.round(width * dpr));
      canvasNode.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const unit = applyFont(probe, 100) / 100;
      const targetWidth = width * (coarse ? 0.93 : 0.86);
      const font = Math.max(26, Math.min(targetWidth / unit, height * 0.5));
      const wordWidth = applyFont(probe, font);
      const left = (width - wordWidth) / 2;
      const baseline = Math.round(height * 0.575);
      const capHeight = font * 0.73;
      const top = baseline - capHeight;
      const floorY = baseline + font * 0.05;

      const word = makeLayer(width, height, dpr);
      applyFont(word.ctx, font);
      word.ctx.textAlign = 'left';
      word.ctx.textBaseline = 'alphabetic';
      const fill = word.ctx.createLinearGradient(left, 0, left + wordWidth, 0);
      fill.addColorStop(0, 'rgba(167, 99, 255, 0.2)');
      fill.addColorStop(0.28, 'rgba(216, 170, 255, 0.88)');
      fill.addColorStop(0.44, 'rgba(244, 234, 255, 0.98)');
      fill.addColorStop(0.58, '#ffffff');
      fill.addColorStop(1, '#ffffff');
      word.ctx.fillStyle = fill;
      word.ctx.fillText(WORD, left, baseline);

      /* Faceted low-poly shading, clipped to the glyphs themselves. */
      const facets = mulberry32(SEED);
      word.ctx.globalCompositeOperation = 'source-atop';
      for (let index = 0; index < 150; index += 1) {
        const x = left + facets() * wordWidth;
        const y = top - 8 + facets() * (capHeight + 24);
        const size = 14 + facets() * 64;
        word.ctx.beginPath();
        word.ctx.moveTo(x, y);
        word.ctx.lineTo(x + size * (0.4 + facets() * 0.9), y + size * (0.15 + facets() * 0.3));
        word.ctx.lineTo(x + size * 0.12, y + size);
        word.ctx.closePath();
        word.ctx.fillStyle =
          facets() < 0.5
            ? `rgba(255, 255, 255, ${(0.02 + facets() * 0.05).toFixed(3)})`
            : `rgba(139, 92, 246, ${(0.03 + facets() * 0.06).toFixed(3)})`;
        word.ctx.fill();
      }
      const shade = word.ctx.createLinearGradient(0, top, 0, baseline);
      shade.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
      shade.addColorStop(0.42, 'rgba(255, 255, 255, 0)');
      shade.addColorStop(1, 'rgba(76, 29, 149, 0.34)');
      word.ctx.fillStyle = shade;
      word.ctx.fillRect(left, top - 20, wordWidth, capHeight + 40);

      word.ctx.globalCompositeOperation = 'source-over';
      word.ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      word.ctx.lineWidth = Math.max(1, font * 0.006);
      word.ctx.strokeText(WORD, left, baseline);

      /* The left third dissolves: the mote field inherits the silhouette. */
      word.ctx.globalCompositeOperation = 'destination-in';
      const dissolve = word.ctx.createLinearGradient(left, 0, left + wordWidth, 0);
      dissolve.addColorStop(0, 'rgba(0, 0, 0, 0)');
      dissolve.addColorStop(0.28, 'rgba(0, 0, 0, 0.1)');
      dissolve.addColorStop(0.42, 'rgba(0, 0, 0, 0.48)');
      dissolve.addColorStop(0.52, 'rgba(0, 0, 0, 0.95)');
      dissolve.addColorStop(0.6, '#000000');
      dissolve.addColorStop(1, '#000000');
      word.ctx.fillStyle = dissolve;
      word.ctx.fillRect(0, 0, width, height);

      const bloom = makeLayer(width, height, dpr);
      bloom.ctx.font = `${FONT_WEIGHT} ${font}px ${FONT_FAMILY}`;
      const bloomSpaced = bloom.ctx as SpacedContext;
      if ('letterSpacing' in bloom.ctx) bloomSpaced.letterSpacing = `${(-0.038 * font).toFixed(2)}px`;
      bloom.ctx.textAlign = 'left';
      bloom.ctx.textBaseline = 'alphabetic';
      bloom.ctx.fillStyle = 'rgba(168, 85, 247, 0.8)';
      bloom.ctx.shadowColor = 'rgba(168, 85, 247, 0.95)';
      bloom.ctx.shadowBlur = font * 0.42;
      bloom.ctx.fillText(WORD, left, baseline);
      bloom.ctx.fillText(WORD, left, baseline);

      const reflection = makeLayer(width, height, dpr);
      reflection.ctx.save();
      reflection.ctx.filter = `blur(${Math.max(2, font * 0.04)}px)`;
      reflection.ctx.globalAlpha = 0.34;
      reflection.ctx.translate(0, floorY);
      reflection.ctx.scale(1, -0.78);
      reflection.ctx.translate(0, -floorY);
      reflection.ctx.drawImage(word.canvas, 0, 0, width, height);
      reflection.ctx.restore();
      reflection.ctx.globalCompositeOperation = 'source-atop';
      const tint = reflection.ctx.createLinearGradient(0, floorY, 0, height);
      tint.addColorStop(0, 'rgba(168, 85, 247, 0.58)');
      tint.addColorStop(0.52, 'rgba(124, 58, 237, 0.32)');
      tint.addColorStop(1, 'rgba(88, 28, 135, 0)');
      reflection.ctx.fillStyle = tint;
      reflection.ctx.fillRect(0, floorY, width, height);
      reflection.ctx.globalCompositeOperation = 'destination-in';
      const fade = reflection.ctx.createLinearGradient(0, floorY, 0, height);
      fade.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
      fade.addColorStop(0.36, 'rgba(0, 0, 0, 0.34)');
      fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
      reflection.ctx.fillStyle = fade;
      reflection.ctx.fillRect(0, floorY, width, height);

      const still = makeLayer(width, height, dpr);
      const light = mulberry32(SEED + 7);

      /* Vertical light columns rising off the glossy floor. Soft elliptical
         blooms rather than hard-edged bars, so the floor reads as glass. */
      for (let index = 0; index < 9; index += 1) {
        const x = left + wordWidth * (0.06 + index * 0.115) + (light() - 0.5) * 40;
        const beamWidth = 26 + light() * 58;
        still.ctx.save();
        still.ctx.translate(x, floorY + 34);
        still.ctx.scale(1, 4.4);
        const beam = still.ctx.createRadialGradient(0, 0, 0, 0, 0, beamWidth);
        beam.addColorStop(0, `rgba(168, 85, 247, ${(0.055 + light() * 0.05).toFixed(3)})`);
        beam.addColorStop(0.42, 'rgba(139, 92, 246, 0.028)');
        beam.addColorStop(1, 'rgba(88, 28, 135, 0)');
        still.ctx.fillStyle = beam;
        still.ctx.fillRect(-beamWidth, -beamWidth, beamWidth * 2, beamWidth * 2);
        still.ctx.restore();
      }

      /* Nebula breath behind the word. */
      still.ctx.save();
      still.ctx.translate(width * 0.52, top + capHeight * 0.52);
      still.ctx.scale(1, 0.36);
      const halo = still.ctx.createRadialGradient(0, 0, 0, 0, 0, wordWidth * 0.62);
      halo.addColorStop(0, 'rgba(124, 58, 237, 0.24)');
      halo.addColorStop(0.46, 'rgba(91, 33, 182, 0.12)');
      halo.addColorStop(1, 'rgba(76, 29, 149, 0)');
      still.ctx.fillStyle = halo;
      still.ctx.fillRect(-wordWidth, -wordWidth, wordWidth * 2, wordWidth * 2);
      still.ctx.restore();

      /* Horizontal lens bloom at the horizon line. */
      still.ctx.save();
      still.ctx.globalCompositeOperation = 'lighter';
      still.ctx.translate(width * 0.52, floorY);
      still.ctx.scale(1, 0.16);
      const floorBloom = still.ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.36);
      floorBloom.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
      floorBloom.addColorStop(0.2, 'rgba(236, 214, 255, 0.42)');
      floorBloom.addColorStop(0.48, 'rgba(168, 85, 247, 0.22)');
      floorBloom.addColorStop(1, 'rgba(88, 28, 135, 0)');
      still.ctx.fillStyle = floorBloom;
      still.ctx.fillRect(-width * 0.36, -width * 0.36, width * 0.72, width * 0.72);
      still.ctx.restore();

      still.ctx.drawImage(reflection.canvas, 0, 0, width, height);

      const line = still.ctx.createLinearGradient(left - 40, 0, left + wordWidth + 40, 0);
      line.addColorStop(0, 'rgba(251, 245, 255, 0)');
      line.addColorStop(0.24, 'rgba(251, 245, 255, 0.36)');
      line.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
      line.addColorStop(0.74, 'rgba(224, 196, 255, 0.42)');
      line.addColorStop(1, 'rgba(224, 196, 255, 0)');
      still.ctx.save();
      still.ctx.globalCompositeOperation = 'lighter';
      still.ctx.shadowColor = 'rgba(192, 132, 252, 0.9)';
      still.ctx.shadowBlur = font * 0.14;
      still.ctx.fillStyle = line;
      still.ctx.fillRect(left - 32, floorY - 1, wordWidth + 64, 1.7);
      still.ctx.restore();

      still.ctx.save();
      still.ctx.globalCompositeOperation = 'lighter';
      still.ctx.globalAlpha = 0.52;
      still.ctx.drawImage(bloom.canvas, 0, 0, width, height);
      still.ctx.restore();
      still.ctx.drawImage(word.canvas, 0, 0, width, height);

      const motes = buildMotes(probe, font, left, wordWidth, top, capHeight, baseline);
      const droplets = buildDroplets(left, wordWidth, top, capHeight, floorY);
      const embers = buildEmbers(floorY);

      return { static: still, motes, droplets, embers };
    }

    function buildMotes(
      probe: CanvasRenderingContext2D,
      font: number,
      left: number,
      wordWidth: number,
      top: number,
      capHeight: number,
      baseline: number,
    ): Mote[] {
      const sampleWidth = Math.max(1, Math.ceil(width));
      const sampleHeight = Math.max(1, Math.ceil(height));
      const sampler = document.createElement('canvas');
      sampler.width = sampleWidth;
      sampler.height = sampleHeight;
      const sample = sampler.getContext('2d');
      if (!sample) return [];

      applyFont(sample, font);
      sample.textAlign = 'left';
      sample.textBaseline = 'alphabetic';
      sample.fillStyle = '#ffffff';
      sample.fillText(WORD, left, baseline);
      const pixels = sample.getImageData(0, 0, sampleWidth, sampleHeight).data;

      const step = width < 620 ? 4 : 3;
      const fromX = Math.max(0, Math.floor(left));
      const toX = Math.min(sampleWidth, Math.ceil(left + wordWidth * 0.62));
      const fromY = Math.max(0, Math.floor(top - 10));
      const toY = Math.min(sampleHeight, Math.ceil(baseline + 4));
      const points: Array<{ x: number; y: number }> = [];
      for (let y = fromY; y < toY; y += step) {
        for (let x = fromX; x < toX; x += step) {
          if (pixels[(y * sampleWidth + x) * 4 + 3] > 132) points.push({ x, y });
        }
      }

      const random = mulberry32(SEED ^ Math.round(width) ^ Math.round(height));
      for (let index = points.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(random() * (index + 1));
        const held = points[index];
        points[index] = points[swap];
        points[swap] = held;
      }

      const target = coarse ? 900 : 2000;
      const chosen = points.length > target ? points.slice(0, target) : points;
      const motes: Mote[] = chosen.map((point) => {
        const ratio = clamp((point.x - left) / wordWidth, 0, 1);
        const tone: Tone = ratio < 0.2 ? 2 : ratio < 0.36 ? 1 : 0;
        return {
          hx: point.x + (random() - 0.5) * 1.1,
          hy: point.y + (random() - 0.5) * 1.1,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          size: random() < 0.08 ? 2.1 + random() * 2.1 : 0.9 + random() * 1.1,
          alpha: 0.32 + random() * 0.58,
          tone,
          delay: 0.12 + (1 - ratio) * 0.62 + random() * 0.3,
          phase: random() * Math.PI * 2,
          drift: random() < 0.22 ? 0.5 + random() * 1.5 : 0,
          ratio,
          startX: width * (0.08 + random() * 0.68),
          startY: height * (0.02 + random() * 0.6),
        };
      });

      /* A loose cloud of free motes around the dissolve — never sampled from
         a glyph, so the left side sprays past the letterforms like the
         reference's imagination cloud instead of reading as glitter fill. */
      const cloudCount = coarse ? 150 : 420;
      for (let index = 0; index < cloudCount; index += 1) {
        const tone: Tone = random() < 0.62 ? 2 : 1;
        motes.push({
          hx: left + wordWidth * (-0.07 + random() * 0.62),
          hy: top + capHeight * (-0.32 + random() * 1.38),
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          size: 0.6 + random() * 1.3,
          alpha: 0.16 + random() * 0.4,
          tone,
          delay: 0.24 + random() * 1.1,
          phase: random() * Math.PI * 2,
          drift: 0.7 + random() * 2.1,
          ratio: 0,
          startX: width * (0.02 + random() * 0.72),
          startY: height * (0.01 + random() * 0.66),
        });
      }

      return motes;
    }

    function buildDroplets(
      left: number,
      wordWidth: number,
      top: number,
      capHeight: number,
      floorY: number,
    ): Droplet[] {
      const random = mulberry32(SEED + 19);
      return Array.from({ length: coarse ? 12 : 22 }, () => {
        const span = 3.6 + random() * 5.4;
        return {
          x: left + random() * wordWidth * 0.56,
          y: top - 20 + random() * (capHeight + 40),
          vx: -7 + random() * 14,
          vy: -4 - random() * 13,
          size: 1.6 + random() * 4.8,
          phase: random() * Math.PI * 2,
          tone: (random() < 0.34 ? 2 : random() < 0.62 ? 1 : 0) as Tone,
          sway: 3 + random() * 9,
          life: random() * span,
          span,
        };
      }).map((drop) => ({ ...drop, x: clamp(drop.x, left - 30, left + wordWidth * 0.6), y: clamp(drop.y, top - 40, floorY) }));
    }

    function buildEmbers(floorY: number): Ember[] {
      const random = mulberry32(SEED + 37);
      const count = coarse ? 18 : 46;
      return Array.from({ length: count }, () => ({
        x: width * (0.04 + random() * 0.92),
        baseY: floorY + 26 + random() * Math.max(24, height - floorY - 44),
        size: 0.7 + random() * 1.9,
        alpha: 0.1 + random() * 0.26,
        phase: random() * Math.PI * 2,
        speed: 3 + random() * 8,
        sway: 4 + random() * 12,
        travel: 46 + random() * 118,
      }));
    }

    function resetDroplet(drop: Droplet, random: () => number): void {
      drop.life = 0;
      drop.span = 3.6 + random() * 5.4;
      drop.x = layout
        ? clamp(layout.motes.length ? layout.motes[Math.floor(random() * layout.motes.length)].hx + (random() - 0.5) * 90 : 0, 0, width)
        : random() * width;
      drop.y = random() * height * 0.5 + height * 0.16;
      drop.vx = -8 + random() * 16;
      drop.vy = -5 - random() * 14;
      drop.size = 1.4 + random() * 4.6;
      drop.phase = random() * Math.PI * 2;
      drop.sway = 3 + random() * 9;
    }

    function paint(now: number): void {
      if (!layout) return;
      const elapsed = reduce ? 0 : (now - start) / 1000;
      const dt = reduce ? 0 : clamp((now - last) / 1000, 0, 0.05);
      last = now;

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(layout.static.canvas, 0, 0, width, height);

      if (!reduce) {
        const interactive = pointer.active;
        for (const mote of layout.motes) {
          const intro = clamp((elapsed - mote.delay) / 1.45, 0, 1);
          if (intro < 1) {
            const ease = 1 - (1 - intro) ** 3;
            const swirl = Math.sin(ease * Math.PI) * (12 + mote.phase * 5);
            mote.x = mote.startX + (mote.hx - mote.startX) * ease + Math.cos(mote.phase) * swirl;
            mote.y = mote.startY + (mote.hy - mote.startY) * ease + Math.sin(mote.phase) * swirl * 0.7;
            mote.vx = 0;
            mote.vy = 0;
            continue;
          }

          const ratio = mote.ratio;
          const amplitude = (1 - ratio) * 7.2 + 0.6;
          const targetX = mote.hx + Math.cos(elapsed * 0.55 + mote.phase) * amplitude;
          const targetY = mote.hy + Math.sin(elapsed * 0.47 + mote.phase * 1.7) * amplitude * 0.78;
          mote.vx += (targetX - mote.x) * 0.055;
          mote.vy += (targetY - mote.y) * 0.055;
          if (mote.drift) {
            mote.vx += Math.cos(elapsed * 0.3 + mote.phase) * 0.05 * mote.drift;
            mote.vy += Math.sin(elapsed * 0.24 + mote.phase) * 0.05 * mote.drift;
          }
          if (interactive) {
            const dx = mote.x - pointer.x;
            const dy = mote.y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance > 0.01 && distance < 168) {
              const force = ((1 - distance / 168) ** 2) * 34;
              mote.vx += (dx / distance) * force * dt * 9;
              mote.vy += (dy / distance) * force * dt * 9;
            }
          }
          mote.vx *= 0.9;
          mote.vy *= 0.9;
          mote.x += mote.vx;
          mote.y += mote.vy;
        }

        const random = Math.random;
        for (const drop of layout.droplets) {
          drop.life += dt;
          if (drop.life >= drop.span) resetDroplet(drop, random);
          drop.x += (drop.vx + Math.sin(elapsed * 0.8 + drop.phase) * drop.sway) * dt;
          drop.y += drop.vy * dt;
          drop.vy -= 2.2 * dt;
        }
      } else {
        for (const mote of layout.motes) {
          mote.x = mote.hx;
          mote.y = mote.hy;
        }
      }

      if (!reduce && pointer.active) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 190);
        glow.addColorStop(0, 'rgba(236, 220, 255, 0.14)');
        glow.addColorStop(0.42, 'rgba(168, 85, 247, 0.08)');
        glow.addColorStop(1, 'rgba(124, 58, 237, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = glow;
        ctx.fillRect(pointer.x - 190, pointer.y - 190, 380, 380);
        ctx.restore();
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (!reduce) {
        for (const drop of layout.droplets) {
          const life = drop.life / drop.span;
          const alpha = Math.sin(Math.PI * life) * 0.75;
          if (alpha <= 0.01) continue;
          const sprite = sprites[drop.tone];
          const size = drop.size * 7;
          ctx.globalAlpha = alpha;
          ctx.drawImage(sprite, drop.x - size / 2, drop.y - size / 2, size, size);
          const core = drop.size * 1.6;
          ctx.globalAlpha = alpha * 0.9;
          ctx.drawImage(sprite, drop.x - core / 2, drop.y - core / 2, core, core);
        }

        /* Floor embers: tiny sparks lifting off the glossy plane, each on its
           own slow loop. They keep the lower third alive without ever
           competing with the word. */
        for (const ember of layout.embers) {
          const progress = ((elapsed * ember.speed + ember.phase * 23) % ember.travel) / ember.travel;
          const alpha = Math.sin(Math.PI * progress) * ember.alpha;
          if (alpha <= 0.008) continue;
          const x = ember.x + Math.sin(elapsed * 0.42 + ember.phase) * ember.sway;
          const y = ember.baseY - progress * ember.travel;
          const size = ember.size * 5;
          ctx.globalAlpha = alpha;
          ctx.drawImage(sprites[2], x - size / 2, y - size / 2, size, size);
        }
      }

      for (const mote of layout.motes) {
        const sprite = sprites[mote.tone];
        const size = mote.size * (mote.tone === 0 ? 4.4 : 5);
        ctx.globalAlpha = mote.alpha;
        ctx.drawImage(sprite, mote.x - size / 2, mote.y - size / 2, size, size);
      }

      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function tick(now: number): void {
      if (disposed) return;
      paint(now);
      if (!reduce) raf = requestAnimationFrame(tick);
    }

    /**
     * Build the field once per effective resolution.
     *
     * Sampling the glyph pixels is the expensive part of this component, and
     * the opening seconds used to rebuild it several times: the shell settles,
     * a scrollbar appears and disappears, and the status strip reflows, each
     * one a new host size. Every rebuild is a long task, so it is paid for
     * only when the canvas backing store would actually change, and it never
     * restarts the assembly — that belongs to the page load, not to a relayout.
     */
    function rebuild(): void {
      if (disposed) return;
      const rect = hostNode.getBoundingClientRect();
      if (rect.width < 24 || rect.height < 24) return;
      const nextDpr = clamp(window.devicePixelRatio || 1, 1, 2);
      const nextWidth = Math.max(1, Math.round(rect.width * nextDpr));
      const nextHeight = Math.max(1, Math.round(rect.height * nextDpr));
      if (layout && nextWidth === builtWidth && nextHeight === builtHeight) return;
      const assembling = layout === null;
      const previousStart = start;
      width = rect.width;
      height = rect.height;
      cancelAnimationFrame(raf);
      layout = buildLayout();
      builtWidth = canvasNode.width;
      builtHeight = canvasNode.height;
      if (assembling) {
        start = performance.now();
      } else {
        start = previousStart;
        /* The motes were re-sampled for the new resolution; they belong at
           their home pixels now, not flying in from the corner. */
        for (const mote of layout.motes) {
          mote.x = mote.hx;
          mote.y = mote.hy;
        }
      }
      last = performance.now();
      if (reduce) paint(last);
      else raf = requestAnimationFrame(tick);
    }

    function onPointerMove(event: PointerEvent): void {
      const rect = canvasNode.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = pointer.x > -40 && pointer.y > -40 && pointer.x < width + 40 && pointer.y < height + 40;
    }

    function onPointerLeave(): void {
      pointer.active = false;
    }

    function onReduceChange(): void {
      reduce = reduceQuery.matches;
      cancelAnimationFrame(raf);
      if (reduce) paint(performance.now());
      else {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(rebuildFrame);
      window.clearTimeout(settleTimer);
      /* The first build is immediate: the mark is the first thing the page
         paints. Afterwards a burst of notifications is coalesced — the shell
         settling and a scrollbar toggling arrive within a few hundred
         milliseconds, and rebuilding inside that window only produces long
         tasks for a size that is about to change again. */
      if (!layout) {
        rebuildFrame = requestAnimationFrame(rebuild);
        return;
      }
      settleTimer = window.setTimeout(() => {
        rebuildFrame = requestAnimationFrame(rebuild);
      }, 140);
    });
    observer.observe(hostNode);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    reduceQuery.addEventListener('change', onReduceChange);
    rebuildFrame = requestAnimationFrame(rebuild);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rebuildFrame);
      window.clearTimeout(settleTimer);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      reduceQuery.removeEventListener('change', onReduceChange);
    };
  }, []);

  return <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />;
}
