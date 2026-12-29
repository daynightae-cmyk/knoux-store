'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { divisions } from '@/lib/entities';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './DivisionGalaxy.module.css';

/**
 * DivisionGalaxy — the eight wings as one constellation (mandate §9).
 *
 * Every wing is a planet built from a REAL first-viewport capture of its own
 * page (public/knoux-wings/<id>.webp, captured by qa/visual-parity/
 * _capture-wings.mjs against the live preview) — a `shot`, never a mock.
 * Hovering or focusing a planet opens its world beside the constellation;
 * activating it enters the page. The constellation lines, the slow orbital
 * drift and the pointer parallax are pure CSS transforms (no WebGL), paused
 * offscreen via IntersectionObserver and fully still under reduced motion.
 *
 * WordPress appears as a planet and a real link only — its section, its own
 * sky and its behavior are untouched (LOCKED).
 */
export function DivisionGalaxy() {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Pause the drift when the galaxy scrolls out of view (mandate §13 perf).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      el.toggleAttribute('data-paused', !entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pointer parallax: the constellation tilts toward the pointer. Transform
  // only, clamped, disabled for reduced motion (the CSS guard) and for
  // coarse pointers where hover does not exist.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      el.style.setProperty('--galaxy-tilt-x', (y * -6).toFixed(2));
      el.style.setProperty('--galaxy-tilt-y', (x * 8).toFixed(2));
    };
    const onLeave = () => {
      el.style.setProperty('--galaxy-tilt-x', '0');
      el.style.setProperty('--galaxy-tilt-y', '0');
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const current = divisions[active];

  return (
    <div className={styles.galaxy} data-spatial ref={stageRef} data-active={active}>
      <div className={styles.stage}>
        <svg className={styles.routes} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {divisions.map((wing, index) => (
            <line key={wing.id} x1="50" y1="50" x2={wingPositions[index][0]} y2={wingPositions[index][1]} className={active === index ? styles.routeActive : undefined} />
          ))}
          <circle cx="50" cy="50" r="26" className={styles.orbit} />
        </svg>
        <div className={styles.core}>
          <span>KNOuX</span>
          <small>{t('ONE PRACTICE')}</small>
        </div>

        <ul className={styles.planets} aria-label={t('The eight wings as one galaxy.')}>
          {divisions.map((wing, index) => (
            <li
              key={wing.id}
              className={styles.planetSlot}
              style={{ '--wing-x': `${wingPositions[index][0]}%`, '--wing-y': `${wingPositions[index][1]}%` } as CSSProperties}
            >
              <button
                type="button"
                className={`${styles.planet} ${active === index ? styles.planetActive : ''}`}
                aria-pressed={active === index}
                data-galaxy-planet={wing.id}
                aria-label={`${wing.label} — ${wing.statement}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => { window.location.assign(wing.route); }}
              >
                <Image src={`/knoux-wings/${wing.id}.webp`} alt="" width={220} height={220} unoptimized className={styles.planetShot} />
                <span className={styles.planetRing} aria-hidden="true" />
                <span className={styles.planetRing} aria-hidden="true" />
                <span className={styles.planetTag}>{wing.index}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <aside className={styles.world} aria-live="polite" data-galaxy-world={current.id}>
        <span className={styles.worldIndex}>{current.index} / 08</span>
        <h3 className={styles.worldName}>{current.label}</h3>
        <p className={styles.worldStatement} dir="auto" data-galaxy-statement>{current.statement}</p>
        <span className={styles.worldShotBadge}>{t('Real first view of the page.')}</span>
        <Link href={current.route} className={`action ${styles.worldEnter}`}>
          {t('Enter the wing')} <span aria-hidden="true">↗</span>
        </Link>
      </aside>
    </div>
  );
}

/**
 * Constellation points for the eight wings, in division order (navigation
 * order from src/lib/entities.ts). Same anchors the former ArchitecturalMap
 * used, so the institution's spatial grammar is continuous.
 */
const wingPositions: ReadonlyArray<readonly [number, number]> = [
  [13, 22], [38, 16], [76, 20], [88, 43],
  [76, 75], [52, 82], [24, 73], [11, 49],
];