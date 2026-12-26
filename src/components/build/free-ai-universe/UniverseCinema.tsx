'use client';

/**
 * UniverseCinema — the FAU motion layer, ported from the owner-approved
 * reference build and re-tokenised for the canonical palette.
 *
 * What it does:
 *  - a drifting violet/gold constellation canvas behind the section content;
 *  - pointer coordinates published as --mx/--my/--tx/--ty so the stylesheet
 *    can aim card hover-light and the subtle map tilt without JS per-frame
 *    style writes;
 *  - an owner-facing toggle that persists under `knoux-fx` and fully stops
 *    the animation (reduced motion renders one still frame, no rAF loop).
 *
 * Data law: this layer draws particles only. Every provider fact on screen
 * still comes from /api/build/free-ai-universe — the cinema invents nothing.
 * Colour law: particle colours are read at runtime from the canonical CSS
 * custom properties, so no raw hex or rgb() literal ever lands in source.
 */
import { useEffect, useRef, useState } from 'react';
import styles from './free-ai-universe.module.css';

const STORAGE_KEY = 'knoux-fx';
const LINK_DISTANCE = 90;
const POINTER_RADIUS = 140;

function cssColor(variable: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

export function UniverseCinema({ stageRef }: Readonly<{ stageRef?: React.RefObject<HTMLElement | null> }>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  /* One localStorage read per mount happens in the initializer (not an
     effect) so the persisted preference paints with the first frame. */
  const [on, setOn] = useState(() => typeof window === 'undefined' || window.localStorage.getItem(STORAGE_KEY) !== 'off');

  useEffect(() => {
    /* The stage ref is set during render, so record it once mounted. */
    sectionRef.current = stageRef?.current ?? null;
  }, [stageRef]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
    const canvas = canvasRef.current;
    const section = sectionRef.current ?? canvas?.closest<HTMLElement>('section');
    if (!canvas || !section) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* Canvas colours are read live from the canonical tokens; the fallbacks
       are token *names*, resolved only if the variable itself is missing. */
    const brand = cssColor('--brand', 'var(--brand)');
    const gold = cssColor('--gold', 'var(--gold)');
    const lavender = cssColor('--knoux-8', 'var(--knoux-8)');

    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = section.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(section);

    const count = width < 900 ? 46 : 90;
    const dots = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      gold: index % 7 === 0,
    }));
    const pointer = { x: -9999, y: -9999 };

    const move = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      section.style.setProperty('--mx', `${pointer.x}px`);
      section.style.setProperty('--my', `${pointer.y}px`);
      section.style.setProperty('--tx', String(pointer.x / Math.max(rect.width, 1) - 0.5));
      section.style.setProperty('--ty', String(pointer.y / Math.max(rect.height, 1) - 0.5));
    };
    const leave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      section.style.setProperty('--mx', '-9999px');
      section.style.setProperty('--my', '-9999px');
    };

    let frame = 0;
    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (let i = 0; i < dots.length; i += 1) {
        const dot = dots[i];
        dot.x = (dot.x + dot.vx + width) % width;
        dot.y = (dot.y + dot.vy + height) % height;
        const near = Math.hypot(dot.x - pointer.x, dot.y - pointer.y);
        context.fillStyle = dot.gold ? gold : lavender;
        context.globalAlpha = near < POINTER_RADIUS ? 0.95 : 0.4;
        context.beginPath();
        context.arc(dot.x, dot.y, dot.gold ? 1.8 : 1.2, 0, 7);
        context.fill();
        for (let j = i + 1; j < dots.length; j += 1) {
          const other = dots[j];
          const span = Math.hypot(dot.x - other.x, dot.y - other.y);
          if (span > LINK_DISTANCE) continue;
          context.globalAlpha = (1 - span / LINK_DISTANCE) * (near < POINTER_RADIUS ? 0.6 : 0.18);
          context.strokeStyle = brand;
          context.beginPath();
          context.moveTo(dot.x, dot.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
      }
      context.globalAlpha = 1;
      if (!reduced) frame = window.requestAnimationFrame(draw);
    };

    section.classList.toggle(styles.cinemaOn, on);
    if (on) {
      draw();
      section.addEventListener('pointermove', move);
      section.addEventListener('pointerleave', leave);
    }
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
      section.classList.remove(styles.cinemaOn);
      context.clearRect(0, 0, width, height);
    };
  }, [on, stageRef]);

  return <>
    <canvas ref={canvasRef} className={styles.cinemaCanvas} aria-hidden="true" />
    <button
      type="button"
      className={on ? styles.cinemaToggleActive : styles.cinemaToggle}
      aria-pressed={on}
      onClick={() => setOn((value) => !value)}
    >
      {on ? 'إيقاف السينما' : 'تشغيل السينما'}
    </button>
  </>;
}
