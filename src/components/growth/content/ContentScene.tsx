'use client';

import { useEffect, useState } from 'react';
import { growthModules } from '@/data/growth';
import { KXLens } from '@/components/KXLens';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './ContentScene.module.css';

/**
 * ContentScene — the Content Systems channel's hero scene (v2 §Growth): a
 * topic tree that grows from the channel's real practice. The trunk is the
 * channel's own output ("Topic and intent structure"); the three branches are
 * its published outputs; each leaf is the real G-11 / G-12 module activity
 * that produces it, flipping to show that activity list.
 *
 * Truth contract: the outputs and activities come verbatim from
 * `growthChannelsDetail` and `growthModules` (G-11 Content Production, G-12
 * Technical SEO). No topic, volume number or performance claim is invented.
 * The tree is a demonstration on the badged توضيحي stage.
 *
 * Motion contract (v2): the growth is the one 600ms cubic-bezier(.2,.8,.2,1)
 * move, staggered per branch, and it only runs when acted on and on screen;
 * under prefers-reduced-motion the tree sits fully grown as a plain nested
 * list. No WebGL.
 */

const BRANCHES = [
  {
    output: 'Topic and intent structure',
    moduleId: 'growth-content-production',
  },
  {
    output: 'Produced and edited content',
    moduleId: 'growth-content-production',
  },
  {
    output: 'Publication and repurposing plan',
    moduleId: 'growth-content-production',
  },
  {
    output: 'Performance review by topic, not by volume',
    moduleId: 'growth-reporting',
  },
] as const;

export function ContentScene({ bare = false }: { bare?: boolean }) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);

  const [grown, setGrown] = useState(false);
  const [openLeaf, setOpenLeaf] = useState<string | null>(null);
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
    const el = document.querySelector('[data-content-stage]');
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setRunning(entry.isIntersecting);
      // The tree grows once, when it first enters the viewport — an entrance,
      // not an autonomous loop.
      if (entry.isIntersecting) setGrown(true);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const grownOn = grown || reduced;

  return (
    <KXLens kind="demo" title={t('Content built from subject-matter input, structured by intent.')}>
      <div className={styles.scene} data-spatial data-content-stage data-paused={!running || reduced} data-bare={bare || undefined}>
        <div className={styles.grove}>
          <div className={styles.trunk} data-grown={grownOn ? '' : undefined}>
            <span className={styles.trunkTag} dir="ltr">TOPIC STRUCTURE</span>
            <strong className={styles.trunkName} dir="auto">{t('Topic and intent structure')}</strong>
            <span className={styles.trunkNote} dir="auto">
              {t('Content built from subject-matter input rather than generated volume.')}
            </span>
          </div>
          <div className={styles.branches}>
            {BRANCHES.map((branch, index) => {
              const moduleEntry = growthModules.find((entry) => entry.id === branch.moduleId);
              const leafId = `${branch.moduleId}-${index}`;
              const isOpen = openLeaf === leafId;
              return (
                <div
                  key={leafId}
                  className={styles.branch}
                  data-grown={grownOn ? '' : undefined}
                  style={{ '--stagger': index } as React.CSSProperties}
                >
                  <div className={styles.leaf} data-open={isOpen || undefined}>
                    <button
                      type="button"
                      className={styles.leafFace}
                      aria-expanded={isOpen}
                      onClick={() => setOpenLeaf(isOpen ? null : leafId)}
                    >
                      <span className={styles.leafOutput} dir="auto">{branch.output}</span>
                      <span className={styles.leafCode} dir="ltr">{moduleEntry?.code}</span>
                    </button>
                    {moduleEntry ? (
                      <div className={styles.leafDetail} inert={!isOpen}>
                        <span className={styles.leafStatement} dir="auto">{moduleEntry.statement}</span>
                        <ul className={styles.leafActs}>
                          {moduleEntry.activities.slice(0, 3).map((activity) => (
                            <li key={activity} dir="auto">{activity}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.readout}>
          <span className={styles.status} aria-live="polite">
            <span className={styles.dot} aria-hidden="true" />
            {grownOn
              ? t('Grown: every leaf is a real module activity, flip one to read it.')
              : t('The tree grows when you ask: structure first, production and review follow.')}
          </span>
          <button type="button" className={styles.growBtn} aria-pressed={grownOn} onClick={() => setGrown((value) => !value)}>
            {grownOn ? t('Fold the tree') : t('Grow the tree')}
          </button>
          <p className={styles.note}>
            {t('Outputs and activities are the channel\'s published practice — no volume, calendar count or performance claim is implied.')}
          </p>
        </div>
      </div>
    </KXLens>
  );
}
