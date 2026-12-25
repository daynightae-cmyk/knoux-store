'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { divisions } from '@/lib/entities';
import { KXLens } from '@/components/KXLens';
import { formatBrandedTitle } from '@/lib/metadata';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './CrawlerScene.module.css';

/**
 * CrawlerScene — the SEO channel's hero scene (v2 visual brief, §Growth):
 * an ISOMETRIC map of the real KNOuX site. A small crawler walks from the
 * home document to each wing; a wing lights when it is visited, the readout
 * names the route being crawled, and when the walk finishes the first search
 * result card for the site drops in beside the map.
 *
 * Truth contract: every wing tile and every route in the readout is a
 * genuinely published route, computed from the same data modules the sitemap
 * reads (no invented page counts, no fake crawl metrics). The title and
 * description on the result card are this site's own published metadata.
 * The walk is a demonstration (badged "توضيحي" through KXLens) — it never
 * claims to be a crawl of the visitor's site.
 *
 * Motion contract (v2): the crawler is the one animated hero; all moves are
 * ~600ms cubic-bezier(.2,.8,.2,1); fully still under prefers-reduced-motion
 * (every wing shown visited, result card already seated); paused offscreen.
 * Pure CSS 3D — no WebGL (the v2 budget allows one WebGL scene site-wide).
 */
type WingTile = { id: string; label: string; index: string; x: number; y: number; route: string };

/**
 * Isometric anchors on the 100×100 board, in division (navigation) order.
 * The board is tilted with CSS perspective, so plain percentage placement
 * already reads as an isometric field; the hub sits at the visual center.
 */
const ANCHORS: ReadonlyArray<readonly [number, number]> = [
  [16, 18], [40, 12], [66, 14], [86, 30],
  [84, 70], [60, 86], [34, 82], [14, 64],
];

const SERP_TITLE = formatBrandedTitle('Digital Headquarters');

export function CrawlerScene({ bare = false }: { bare?: boolean }) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);

  // Real published routes per wing — the same data the sitemap reads.
  const wings = useMemo<WingTile[]>(() => divisions.map((division, index) => ({
    id: division.id,
    label: division.label,
    index: division.index,
    x: ANCHORS[index][0],
    y: ANCHORS[index][1],
    route: division.route,
  })), []);

  const [reduced, setReduced] = useState(false);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  const isResultStep = step >= wings.length;
  const active = wings[step % wings.length];
  const visitedCount = Math.min(step + 1, wings.length);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduced(media.matches);
      if (media.matches) {
        // Reduced motion: every wing shown visited, walk stopped.
        setStep(wings.length - 1);
        setRunning(false);
      }
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [wings.length]);

  // The walk: one wing every 1.7s, the result beat last, then a pause and
  // the walk resumes. Stops offscreen, when paused, or under reduced motion.
  useEffect(() => {
    if (!running || reduced) return;
    const interval = window.setInterval(() => {
      setStep((current) => (current >= wings.length + 1 ? 0 : current + 1));
    }, 1700);
    return () => window.clearInterval(interval);
  }, [running, wings.length, reduced]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <KXLens kind="demo" title={t('Crawl map: the real KNOuX site.')}>
      <div className={styles.scene} data-spatial ref={stageRef} data-paused={!running || reduced} data-bare={bare || undefined}>
        <div className={styles.board} aria-hidden="true">
          <div className={styles.grid} />
          <svg className={styles.edges} viewBox="0 0 100 100" preserveAspectRatio="none">
            {wings.map((wing, wingIndex) => (
              <line
                key={wing.id}
                x1="50"
                y1="50"
                x2={wing.x}
                y2={wing.y}
                className={step >= wingIndex ? styles.edgeLit : undefined}
              />
            ))}
          </svg>
          <div className={styles.hub}>
            <small dir="ltr">knoux.store</small>
          </div>
          {wings.map((wing, wingIndex) => (
            <div
              key={wing.id}
              className={`${styles.wing} ${visitedCount > wingIndex ? styles.wingVisited : ''} ${!isResultStep && active.id === wing.id ? styles.wingActive : ''}`}
              style={{ left: `${wing.x}%`, top: `${wing.y}%` }}
            >
              <span className={styles.wingLabel}>{wing.label}</span>
              <span className={styles.wingIndex}>{wing.index}</span>
            </div>
          ))}
          {!isResultStep && (
            <div className={styles.crawler} style={{ left: `${active.x}%`, top: `${active.y}%` }}>
              <span className={styles.crawlerPulse} aria-hidden="true" />
            </div>
          )}
        </div>

        <div className={styles.readout}>
          <span className={styles.status} aria-live="polite">
            <span className={styles.dot} aria-hidden="true" />
            {isResultStep
              ? t('Final stop: the search result.')
              : running && !reduced
                ? t('Crawler walking the published route map — demonstration, not a crawl of your site.')
                : t('All eight wings reachable from the home document.')}
          </span>
          <div className={styles.readoutRow}>
            <span className={styles.num} dir="ltr">{String(visitedCount).padStart(2, '0')} / 08</span>
            <code className={styles.route} dir="ltr">{active.route}</code>
          </div>
          <div className={`${styles.result} ${isResultStep || reduced ? styles.resultIn : ''}`} aria-hidden={!isResultStep && !reduced}>
            <span className={styles.resultSite} dir="ltr">knoux.store</span>
            <strong className={styles.resultTitle} dir="ltr">{SERP_TITLE}</strong>
            <p className={styles.resultDesc} dir="ltr">Engineering digital systems. Discover the products and practice of KNOuX.</p>
          </div>
          <p className={styles.note}>
            {t('Every node is a real published route from this site. The walk shows how a crawl moves: home document first, then each wing, then its pages.')}
          </p>
        </div>
      </div>
    </KXLens>
  );
}
