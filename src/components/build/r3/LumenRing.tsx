'use client';

/**
 * LUMEN RING — the conduit that circles the preview from outside.
 *
 * Owner directive (2026-12-20): the tube must run around the edges of the
 * preview screen, not diagonally across the workspace. It is a wide optical
 * glass ring; small luminous balls travel inside it, lighting and fading as
 * the code is assembled, and the preview itself appears only when its real
 * document reports ready.
 *
 * Every lit state is derived from the same PreviewBinding as the rail:
 *   idle / waiting       → dim glass, no travelling light
 *   planning/writing/…   → balls travel the ring, lit from real file receipts
 *   preview.ready        → one ignition pulse runs the ring, frame settles lit
 *   error / cancelled    → light stops, last healthy geometry stays
 *
 * There is no timer and no simulated progress. The rounded-rect path is
 * measured from the real frame box with a ResizeObserver, so the ring follows
 * every responsive layout without hardcoded geometry.
 */
import { useEffect, useRef, useState } from 'react';
import type { PreviewBinding } from './usePreviewBinding';
import styles from './build-studio.module.css';

const BALLS = 6;

export function LumenRing({ binding }: { binding: PreviewBinding }) {
  const host = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const measure = () => {
      const next = { w: Math.round(node.clientWidth), h: Math.round(node.clientHeight) };
      setBox((current) => (current.w === next.w && current.h === next.h ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);

  const cancelled = binding.stage === 'CANCELLED';
  const active = !cancelled && (binding.phase === 'planning' || binding.phase === 'writing' || binding.phase === 'building');
  const ignited = binding.previewReady;
  const failed = binding.phase === 'error' || cancelled;
  const progress = binding.progressKnown ? Math.min(1, binding.filesWritten / (binding.filesPlanned || 1)) : null;

  const { w, h } = box;
  const radius = 22;
  const path = w > 2 && h > 2
    ? `M ${radius} 0 H ${w - radius} A ${radius} ${radius} 0 0 1 ${w} ${radius} V ${h - radius} A ${radius} ${radius} 0 0 1 ${w - radius} ${h} H ${radius} A ${radius} ${radius} 0 0 1 0 ${h - radius} V ${radius} A ${radius} ${radius} 0 0 1 ${radius} 0 Z`
    : '';

  return (
    <div
      ref={host}
      className={styles.ringHost}
      data-region="lumen-ring"
      data-active={active ? '' : undefined}
      data-ignited={ignited ? '' : undefined}
      data-failed={failed ? '' : undefined}
      data-progress={progress === null ? 'indeterminate' : progress > 0 ? 'known' : 'empty'}
      data-reduced={reduced ? '' : undefined}
      aria-hidden="true"
    >
      {path ? (
        <svg className={styles.ringSvg} viewBox={`0 0 ${w} ${h}`} fill="none">
          <defs>
            <linearGradient id="lumen-ring-glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--knoux-7)" stopOpacity="0.9" />
              <stop offset="0.5" stopColor="var(--knoux-8)" stopOpacity="0.95" />
              <stop offset="1" stopColor="var(--knoux-9)" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="lumen-ring-energy" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--knoux-7)" />
              <stop offset="0.6" stopColor="var(--knoux-8)" />
              <stop offset="1" stopColor="var(--knoux-9)" />
            </linearGradient>
          </defs>
          <path id="lumen-ring-path" d={path} />
          {/* Wide glass wall + a thin inner core, both on the same path. */}
          <path className={styles.ringGlass} d={path} />
          <path className={styles.ringWall} d={path} />
          <path className={styles.ringCore} d={path} pathLength={1} />
          {!reduced ? Array.from({ length: BALLS }, (_, index) => (
            <circle
              key={index}
              className={styles.ringBall}
              r={index % 3 === 0 ? 4.2 : index % 3 === 1 ? 3.2 : 2.5}
              style={{ '--ball-index': index } as React.CSSProperties}
            >
              <animateMotion dur={`${3.4 + (index % 3) * 0.55}s`} begin={`${index * 0.42}s`} repeatCount="indefinite">
                <mpath href="#lumen-ring-path" />
              </animateMotion>
            </circle>
          )) : <circle className={styles.ringBall} cx={w / 2} cy={0} r="3.4" />}
          {ignited && !reduced ? (
            <circle className={styles.ringIgnition} r="5">
              <animateMotion dur="0.95s" begin="0s" repeatCount="1" fill="freeze">
                <mpath href="#lumen-ring-path" />
              </animateMotion>
            </circle>
          ) : null}
        </svg>
      ) : null}
    </div>
  );
}