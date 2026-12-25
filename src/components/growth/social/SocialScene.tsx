'use client';

import { useEffect, useState } from 'react';
import { growthReaches } from '@/data/growth';
import { KXLens } from '@/components/KXLens';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './SocialScene.module.css';

/**
 * SocialScene — the Social Media channel's hero scene (v2 §Growth): one base
 * card — the published editorial calendar — fanning into platform blades.
 * Each blade is a real reach KNOuX publishes in `growthReaches` with its own
 * real note; flipping a blade shows that note.
 *
 * Truth contract: the platforms and their notes come verbatim from the data
 * module the site itself uses to describe its reach (instagram, tiktok,
 * youtube, facebook). No cadence number, follower count or result is
 * invented. The fan is a demonstration on the badged توضيحي stage.
 *
 * Motion contract (v2): the fan is the one 600ms cubic-bezier(.2,.8,.2,1)
 * move and it only moves when acted on; under prefers-reduced-motion the
 * blades sit as a plain list with their notes visible. No WebGL.
 */

/** Social reaches in data order, excluding the SEO reach that is not a blade. */
const BLADE_ORDER = ['instagram', 'tiktok', 'youtube', 'facebook'] as const;

const BLADE_TILT = [-24, -8, 8, 24];

export function SocialScene({ bare = false }: { bare?: boolean }) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);

  const blades = BLADE_ORDER.map((id) => growthReaches.find((reach) => reach.id === id)).filter(
    (reach): reach is (typeof growthReaches)[number] => Boolean(reach),
  );

  const [fanned, setFanned] = useState(false);
  const [openNote, setOpenNote] = useState<string | null>(null);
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
    const el = document.querySelector('[data-social-stage]');
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const spread = (fanned || reduced) && running;

  return (
    <KXLens kind="demo" title={t('One calendar, fanned across the platforms it is published to.')}>
      <div className={styles.scene} data-spatial data-social-stage data-paused={!running || reduced} data-bare={bare || undefined}>
        <div className={styles.stageWrap}>
          <div className={styles.fan} data-fanned={spread ? '' : undefined} aria-hidden={reduced}>
            {blades.map((reach, index) => {
              const isOpen = openNote === reach.id;
              return (
                <div
                  key={reach.id}
                  className={styles.blade}
                  style={{ '--tilt': `${spread ? BLADE_TILT[index] : 0}deg`, '--depth': index } as React.CSSProperties}
                  data-open={isOpen || undefined}
                >
                  <button
                    type="button"
                    className={styles.bladeFace}
                    aria-expanded={isOpen}
                    onClick={() => setOpenNote(isOpen ? null : reach.id)}
                    dir="ltr"
                  >
                    {reach.label}
                  </button>
                  <p className={styles.bladeNote} dir="auto">{reach.note}</p>
                </div>
              );
            })}
          </div>
          <div className={styles.baseCard}>
            <span className={styles.baseTag} dir="ltr">EDITORIAL CALENDAR</span>
            <strong className={styles.baseName}>{t('One publishing calendar.')}</strong>
            <span className={styles.baseNote} dir="auto">
              {t('Format and cadence definition; editorial calendar with drafted copy; publishing and community response guidance.')}
            </span>
          </div>
        </div>

        <div className={styles.readout}>
          <span className={styles.status} aria-live="polite">
            <span className={styles.dot} aria-hidden="true" />
            {spread
              ? t('Fanned: each platform receives the calendar at its own format and cadence.')
              : t('Closed: one calendar, one production line, several platforms.')}
          </span>
          <button type="button" className={styles.fanBtn} aria-pressed={spread} onClick={() => setFanned((value) => !value)}>
            {spread ? t('Close the fan') : t('Fan the blades')}
          </button>
          <p className={styles.note}>
            {t('Platforms and notes are the site\'s own published reach data — no cadence number, follower count or result is implied.')}
          </p>
        </div>
      </div>
    </KXLens>
  );
}
