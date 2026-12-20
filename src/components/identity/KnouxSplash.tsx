'use client';

/**
 * KNOuX site-start splash.
 *
 * The Sentinel (see KnouxMascot) flies in over the cosmic canvas, lands with a
 * smile, sparks, and the wordmark rises out of the violet/gold horizon before
 * the whole veil irises shut into the centre. It is the site's opening beat —
 * the same arrival language the Build division uses, led by the mascot instead
 * of the sigil.
 *
 * Contract, because a splash is exactly the surface that can hold a platform
 * hostage if it is careless:
 *   - `src/app/layout.tsx` arms `html[data-site-splash="armed"]` with an inline
 *     script before the first paint, only for a fresh non-/build arrival, never
 *     on reduced motion, and once per tab (`knoux-site-splash`). Without that
 *     attribute the stylesheet keeps this overlay `display:none`, so the server
 *     markup is inert on deep links, returning visits and reduced-motion hosts.
 *     `/build` keeps its own KNOUX arrival (BuildBootSequence), so the two
 *     openings never stack;
 *   - presentational only: aria-hidden, pointer-events:none, no focusable
 *     descendants — it can never swallow a click or a Tab stop;
 *   - the first pointer gesture, Escape, Enter or Space releases it at once,
 *     and the full sequence is 1.75s + a 0.58s iris, so it cannot linger;
 *   - timers are cleaned up on unmount and the session flag is written on every
 *     exit path, so the splash can never loop.
 */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { KnouxMascot, type Pose } from '@/components/mascot/KnouxMascot';
import styles from './knoux-splash.module.css';

const SESSION_KEY = 'knoux-site-splash';
const ARRIVE_MS = 620;
const GREET_MS = 1180;
const HOLD_MS = 1750;
const EXIT_MS = 580;

const WORDMARK = ['K', 'N', 'O', 'U', 'X'] as const;

function remember() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, 'seen');
  } catch {
    // Blocked storage must not trap the visitor in an opening loop: the veil
    // still releases on its timers, it simply may play again next tab.
  }
}

export function KnouxSplash() {
  const root = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<Pose>('flying');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const element = root.current;
    const html = document.documentElement;
    if (!element || html.dataset.siteSplash !== 'armed') return;

    let cancelled = false;
    let finished = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
      delete html.dataset.siteSplash;
      remember();
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', release, true);
      setDone(true);
    };

    const release = () => {
      if (finished || element.classList.contains(styles.leaving)) return;
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', release, true);
      element.classList.add(styles.leaving);
      window.setTimeout(finish, EXIT_MS);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' && event.key !== 'Enter' && event.key !== ' ') return;
      // A modal workspace dialog owns Escape while open; the splash only yields
      // when it is the topmost surface.
      if (document.querySelector('dialog[open]')) return;
      release();
    };

    later(() => setPose('success'), ARRIVE_MS);
    later(() => setPose('waiting'), GREET_MS);
    later(release, HOLD_MS);
    document.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', release, true);

    return () => {
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', release, true);
      // Leaving mid-splash must not keep the attribute armed for the next
      // surface, otherwise the veil would reappear without its timers.
      if (html.dataset.siteSplash === 'armed') {
        delete html.dataset.siteSplash;
        remember();
      }
    };
  }, []);

  if (done) return null;

  return (
    <div className={styles.splash} ref={root} aria-hidden="true" data-splash>
      <span className={styles.nebula} />
      <span className={styles.stars} />
      <span className={styles.starsFar} />
      <span className={styles.aurora} />
      <span className={styles.embers} />

      <svg className={styles.gate} viewBox="0 0 900 520" fill="none" aria-hidden="true">
        <ellipse className={styles.gateOuter} cx="450" cy="300" rx="392" ry="150" />
        <ellipse className={styles.gateMid} cx="450" cy="300" rx="286" ry="212" />
        <path className={styles.gateAxis} d="M60 300h780M450 40v460" />
        <path className={styles.gateCrest} d="M330 300 C 330 170, 570 170, 570 300" />
      </svg>

      <div className={styles.stage}>
        <div className={styles.mascotWrap}>
          <KnouxMascot pose={pose} size={212} />
        </div>

        <div className={styles.wordmark} dir="ltr" aria-hidden="true">
          {WORDMARK.map((letter, index) => (
            <span key={letter} style={{ '--letter-index': index } as CSSProperties}>{letter}</span>
          ))}
          <i className={styles.sheen} />
        </div>

        <div className={styles.divider}>
          <span />
          <b>KNOuX STORE</b>
          <span />
        </div>

        <div className={styles.caption}>الحارس · SENTINEL</div>
        <div className={styles.tagline}>استجابة — دائماً معك</div>
        <div className={styles.taglineEn}>ALWAYS WITH YOU</div>
      </div>

      <div className={styles.charge}><i /></div>
      <div className={styles.meta}>
        <span>KNOUx / ARRIVAL</span>
        <span className={styles.metaHint}>ESC TO ENTER</span>
      </div>
      <span className={`${styles.corner} ${styles.cornerTl}`} />
      <span className={`${styles.corner} ${styles.cornerTr}`} />
      <span className={`${styles.corner} ${styles.cornerBl}`} />
      <span className={`${styles.corner} ${styles.cornerBr}`} />
    </div>
  );
}
