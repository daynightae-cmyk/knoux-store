'use client';

import { useEffect, useState } from 'react';
import { KXLens } from '@/components/KXLens';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './MetaAdsScene.module.css';

/**
 * MetaAdsScene — the Meta Advertising channel's hero scene (v2 §Growth):
 * a phone that turns between the real paid placements — Feed, Story, Reel —
 * with the audience architecture (segments, exclusions, retargeting windows)
 * standing behind it as overlapping circles.
 *
 * Truth contract: every fact on the phone and the circles is this channel's
 * published practice — placements and creative specification from G-04
 * (Social Campaign Setup), variant axis from G-07 (Creative Preparation),
 * audience structure from G-05 (Audience Architecture), placements from the
 * channel's own outputs. No asset, metric, result or audience size is
 * invented: the frame shows structure, badged توضيحي.
 *
 * Motion contract (v2): the turn is the one 600ms cubic-bezier(.2,.8,.2,1)
 * move; under prefers-reduced-motion the three placements sit as a plain
 * list. No WebGL.
 */

const PLACEMENTS = [
  {
    id: 'feed',
    label: 'Feed',
    ratio: '4:5',
    device: 'Mobile / desktop',
    facts: ['Placement and device configuration', 'Creative specification and asset requirements'],
  },
  {
    id: 'story',
    label: 'Story',
    ratio: '9:16',
    device: 'Full-screen vertical',
    facts: ['Adaptation across formats and aspect ratios', 'Variant production with one variable each'],
  },
  {
    id: 'reel',
    label: 'Reel',
    ratio: '9:16',
    device: 'Short-form vertical',
    facts: ['Copy drafting and localisation', 'Retargeting windows agreed in advance'],
  },
] as const;

type PlacementId = (typeof PLACEMENTS)[number]['id'];

const AUDIENCE_CIRCLES = [
  { label: 'Audience segment definition', tone: 'one' },
  { label: 'Exclusion and suppression rules', tone: 'two' },
  { label: 'Retargeting window design', tone: 'three' },
] as const;

export function MetaAdsScene({ bare = false }: { bare?: boolean }) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);

  const [placement, setPlacement] = useState<PlacementId>('feed');
  const [reduced, setReduced] = useState(false);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = document.querySelector('[data-metaads-stage]');
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const current = PLACEMENTS.find((entry) => entry.id === placement) ?? PLACEMENTS[0];

  return (
    <KXLens kind="demo" title={t('Placements turn; the audience structure stands behind them.')}>
      <div className={styles.scene} data-spatial data-metaads-stage data-paused={!running || reduced} data-bare={bare || undefined}>
        <div className={styles.stageWrap}>
          <div className={styles.audience} aria-hidden="true">
            {AUDIENCE_CIRCLES.map((circle) => (
              <span key={circle.label} className={styles.circle} data-tone={circle.tone} />
            ))}
          </div>
          <div className={styles.phone}>
            {/* The key remount gives each selection one real 600ms turn —
                motion as the result of the action, nothing loops. */}
            <div className={styles.phoneBody} key={current.id} data-ratio={current.ratio.replace(':', '')}>
              <span className={styles.phoneNotch} aria-hidden="true" />
              <div className={styles.frame} data-placement={current.id}>
                <span className={styles.framePlacement} dir="ltr">{current.label}</span>
                <span className={styles.frameRatio} dir="ltr">{current.ratio}</span>
                <span className={styles.frameDevice} dir="auto">{current.device}</span>
                <span className={styles.frameEmpty}>{t('No approved asset — the frame shows the placement structure only.')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.readout}>
          <span className={styles.status} aria-live="polite">
            <span className={styles.dot} aria-hidden="true" />
            {t('Paid social built on audience structure: placements configured, variants produced with one variable each.')}
          </span>
          <div className={styles.controls} role="group" aria-label={t('Choose a placement')}>
            {PLACEMENTS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={styles.placementBtn}
                aria-pressed={placement === entry.id}
                onClick={() => setPlacement(entry.id)}
                dir="ltr"
              >
                {entry.label} <span className={styles.btnRatio}>{entry.ratio}</span>
              </button>
            ))}
          </div>
          <ul className={styles.circlesList}>
            {AUDIENCE_CIRCLES.map((circle) => (
              <li key={circle.label} dir="auto">{circle.label}</li>
            ))}
          </ul>
          <p className={styles.note}>
            {t('Structure from the channel\'s published practice — no audience size, metric or result is implied.')}
          </p>
        </div>
      </div>
    </KXLens>
  );
}
