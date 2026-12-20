'use client';

/**
 * KNOuX Living Mascot — the Sentinel.
 *
 * Drawn entirely in SVG + CSS from the owner's mascot storyboard: a golden
 * crowned sentinel with a dark glossy visor, violet eyes and the K briefcase.
 * It is never a raster image: every expression is vector geometry and every
 * motion is a CSS transform, so it stays sharp, themeable with the nine
 * canonical tokens and cheap enough for a sidebar companion or a splash.
 *
 * Moods (driven by real workspace state or by the splash sequence):
 *   idle    — calm hover, slow blink
 *   focus   — narrowed eyes, steady glow (generation / planning running)
 *   happy   — smiling arcs + gold sparkles (preview ready / success)
 *   excited — wide eyes + hop (pointer click / discovery finished)
 *   angry   — slanted eyes + gold lightning (error)
 *   sleep   — closed eyes + drifting Zzz (cancelled / dormant)
 *   fly     — tilted flight pose with a violet trail (splash entrance)
 *
 * The pointer tilts the whole rig and the head, and the eyes follow it. All
 * motion collapses under `prefers-reduced-motion: reduce`.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './knoux-mascot.module.css';

export type MascotMood = 'idle' | 'focus' | 'happy' | 'excited' | 'angry' | 'sleep' | 'fly';

export function KnouxMascot({
  mood = 'idle',
  size = 96,
  interactive = false,
  className,
  title,
}: Readonly<{
  mood?: MascotMood;
  size?: number;
  interactive?: boolean;
  className?: string;
  title?: string;
}>) {
  const host = useRef<HTMLSpanElement>(null);
  const [burst, setBurst] = useState(false);
  const burstTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!interactive) return;
    const node = host.current;
    if (!node) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastX = 0;
    let lastY = 0;

    const apply = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(-1, Math.min(1, ((lastX - rect.left) / rect.width - 0.5) * 2.4));
      const y = Math.max(-1, Math.min(1, ((lastY - rect.top) / rect.height - 0.5) * 2.4));
      node.style.setProperty('--mx', x.toFixed(3));
      node.style.setProperty('--my', y.toFixed(3));
    };
    const onMove = (event: PointerEvent) => {
      if (still.matches || event.pointerType !== 'mouse') return;
      lastX = event.clientX;
      lastY = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      node.style.setProperty('--mx', '0');
      node.style.setProperty('--my', '0');
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (burstTimer.current) window.clearTimeout(burstTimer.current);
    };
  }, [interactive]);

  const poke = () => {
    if (!interactive) return;
    setBurst(true);
    if (burstTimer.current) window.clearTimeout(burstTimer.current);
    burstTimer.current = window.setTimeout(() => setBurst(false), 760);
  };

  const state: MascotMood = burst ? 'excited' : mood;
  const style = { '--mascot-size': `${size}px` } as CSSProperties;

  return (
    <span
      ref={host}
      className={className ? `${styles.mascot} ${className}` : styles.mascot}
      data-mascot
      data-mood={state}
      data-burst={burst ? '' : undefined}
      data-interactive={interactive ? '' : undefined}
      style={style}
      onClick={interactive ? poke : undefined}
      role={interactive ? 'img' : undefined}
      aria-label={title ?? `KNOuX Sentinel · ${state}`}
    >
      <svg viewBox="0 0 220 250" className={styles.svg} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="km-helmet" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="var(--knoux-4)" />
            <stop offset="0.55" stopColor="var(--knoux-2)" />
            <stop offset="1" stopColor="var(--knoux-1)" />
          </linearGradient>
          <linearGradient id="km-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--knoux-9)" />
            <stop offset="0.5" stopColor="var(--knoux-8)" stopOpacity="0.35" />
            <stop offset="0.62" stopColor="var(--knoux-9)" />
            <stop offset="1" stopColor="var(--knoux-9)" />
          </linearGradient>
          <linearGradient id="km-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--knoux-6)" />
            <stop offset="1" stopColor="var(--knoux-1)" />
          </linearGradient>
          <radialGradient id="km-eye" cx="0.5" cy="0.4" r="0.7">
            <stop offset="0" stopColor="var(--knoux-8)" />
            <stop offset="1" stopColor="var(--knoux-7)" />
          </radialGradient>
          <radialGradient id="km-aura" cx="0.5" cy="0.45" r="0.55">
            <stop offset="0" stopColor="var(--knoux-7)" stopOpacity="0.4" />
            <stop offset="1" stopColor="var(--knoux-7)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Halo behind the sentinel */}
        <ellipse className={styles.aura} cx="110" cy="120" rx="108" ry="112" fill="url(#km-aura)" />

        {/* Flight trail (splash / fly mood) */}
        <g className={styles.trail} stroke="var(--knoux-7)" strokeLinecap="round" fill="none">
          <path d="M14 150 C 34 132, 44 132, 62 140" strokeWidth="3" opacity="0.7" />
          <path d="M8 176 C 34 160, 50 162, 70 172" strokeWidth="2" opacity="0.45" />
          <path d="M20 202 C 42 190, 54 192, 68 200" strokeWidth="2" opacity="0.3" />
        </g>

        <g className={styles.rig}>
          {/* Legs */}
          <g className={styles.legs}>
            <rect x="80" y="176" width="24" height="34" rx="9" fill="url(#km-body)" stroke="var(--knoux-9)" strokeOpacity="0.55" strokeWidth="1.5" />
            <rect x="116" y="176" width="24" height="34" rx="9" fill="url(#km-body)" stroke="var(--knoux-9)" strokeOpacity="0.55" strokeWidth="1.5" />
            <path d="M80 202 h24 M116 202 h24" stroke="var(--knoux-9)" strokeOpacity="0.7" strokeWidth="2" />
          </g>

          {/* Torso */}
          <g className={styles.torso}>
            <rect x="72" y="120" width="76" height="64" rx="20" fill="url(#km-body)" stroke="var(--knoux-7)" strokeOpacity="0.5" strokeWidth="1.5" />
            <path d="M86 132 h48 M88 178 h44" stroke="var(--knoux-9)" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
            <path className={styles.chestGem} d="M110 142 l8 10 -8 10 -8 -10 z" fill="var(--knoux-9)" />
            <circle className={styles.coreLight} cx="110" cy="152" r="4" fill="var(--knoux-8)" />
          </g>

          {/* Armoured right arm (viewer right) */}
          <g className={styles.armRaise}>
            <rect x="146" y="124" width="18" height="42" rx="9" fill="url(#km-body)" stroke="var(--knoux-9)" strokeOpacity="0.5" strokeWidth="1.4" />
            <circle cx="155" cy="122" r="11" fill="var(--knoux-4)" stroke="var(--knoux-9)" strokeWidth="1.8" />
            <path d="M150 120 l5 -6 5 6" stroke="var(--knoux-9)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>

          {/* K briefcase + left arm */}
          <g className={styles.briefcase}>
            <rect x="14" y="158" width="70" height="50" rx="11" fill="var(--knoux-1)" stroke="var(--knoux-9)" strokeWidth="2.2" />
            <rect x="20" y="164" width="58" height="38" rx="7" fill="none" stroke="var(--knoux-7)" strokeOpacity="0.55" strokeWidth="1" />
            <path d="M36 172 v24 M36 184 l14 -12 M36 184 l15 12" stroke="var(--knoux-9)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* Label marks instead of 9px text: the briefcase reads as the K
                briefcase at every size, and no glyph is ever set below 12px. */}
            <path d="M55 180 h9 M55 186 h6 M55 192 h9" stroke="var(--knoux-8)" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <rect x="72" y="128" width="16" height="38" rx="8" fill="url(#km-body)" stroke="var(--knoux-7)" strokeOpacity="0.5" strokeWidth="1.4" />
          </g>

          {/* Head — crown, helmet, visor, eyes */}
          <g className={styles.head}>
            {/* Golden crown spikes */}
            <g className={styles.crown} fill="url(#km-gold)" stroke="var(--knoux-9)" strokeWidth="1.2" strokeLinejoin="round">
              <path d="M58 52 L50 18 L74 40 Z" />
              <path d="M78 42 L82 8 L98 36 Z" />
              <path d="M100 36 L110 2 L120 36 Z" />
              <path d="M122 36 L138 8 L142 42 Z" />
              <path d="M146 40 L170 18 L162 52 Z" />
            </g>
            {/* Helmet */}
            <rect x="52" y="34" width="116" height="98" rx="34" fill="url(#km-helmet)" stroke="url(#km-gold)" strokeWidth="3" />
            <path d="M66 52 C 80 40, 140 40, 154 52" stroke="var(--knoux-8)" strokeOpacity="0.4" strokeWidth="2" fill="none" strokeLinecap="round" />
            {/* Glossy visor */}
            <rect x="66" y="54" width="88" height="60" rx="24" fill="var(--knoux-1)" stroke="var(--knoux-8)" strokeOpacity="0.28" strokeWidth="1.4" />
            <path d="M74 66 C 86 58, 104 58, 116 62" stroke="var(--knoux-8)" strokeOpacity="0.3" strokeWidth="2.5" fill="none" strokeLinecap="round" />

            {/* Eyes — open (idle / focus / excited) */}
            <g className={styles.eyesOpen}>
              <rect className={styles.eye} x="84" y="72" width="20" height="18" rx="9" fill="url(#km-eye)" />
              <rect className={styles.eye} x="116" y="72" width="20" height="18" rx="9" fill="url(#km-eye)" />
              <circle className={styles.eyeSpark} cx="91" cy="78" r="3" fill="var(--knoux-8)" opacity="0.9" />
              <circle className={styles.eyeSpark} cx="123" cy="78" r="3" fill="var(--knoux-8)" opacity="0.9" />
            </g>
            {/* Eyes — happy arcs */}
            <g className={styles.eyesHappy} stroke="var(--knoux-8)" strokeWidth="4.5" strokeLinecap="round" fill="none">
              <path d="M84 86 C 88 74, 100 74, 104 86" />
              <path d="M116 86 C 120 74, 132 74, 136 86" />
            </g>
            {/* Eyes — angry slants */}
            <g className={styles.eyesAngry} fill="var(--knoux-9)">
              <path d="M82 72 L106 80 L106 90 L82 86 Z" />
              <path d="M138 72 L114 80 L114 90 L138 86 Z" />
            </g>
            {/* Eyes — sleep lines */}
            <g className={styles.eyesSleep} stroke="var(--knoux-8)" strokeWidth="3.5" strokeLinecap="round" fill="none">
              <path d="M86 82 H102" />
              <path d="M118 82 H134" />
            </g>
          </g>

          {/* Effects */}
          <g className={styles.sparkles} fill="var(--knoux-9)">
            <path d="M178 54 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" />
            <path d="M32 92 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" />
            <path d="M186 110 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 z" />
          </g>
          <g className={styles.bolts} stroke="var(--knoux-9)" strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M170 44 l-8 14 9 -2 -7 14" />
            <path d="M42 46 l8 12 -9 -1 8 13" />
          </g>
          <g className={styles.zzz} fill="var(--knoux-8)" fontFamily="var(--font-mono, monospace)" fontWeight="700">
            <text x="164" y="48" fontSize="20">Z</text>
            <text x="182" y="30" fontSize="16" opacity="0.75">z</text>
            <text x="196" y="16" fontSize="13" opacity="0.5">z</text>
          </g>
        </g>
      </svg>
    </span>
  );
}
