'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { WebSystem } from '@/data/services';
import { engineeringStages } from '@/data/services';
import { KXLens } from '@/components/KXLens';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './WebExplodedScene.module.css';

/**
 * WebExplodedScene — the Web division's hero object (v2 brief, §Web): the
 * same four engineering stages rendered as four stacked glass layers.
 * Delivery sits at the back, Interface at the front; separating the stack
 * reveals each layer's real, published stage detail. The six system-type
 * switches swap the readout to that type's real facts (statement,
 * disciplines, artefacts) with its dossier link.
 *
 * Truth contract: stage titles and details come from `engineeringStages`;
 * type facts from `webSystems`. Nothing about price, duration or results is
 * implied. The separation move is the 600ms cubic-bezier(.2,.8,.2,1) beat
 * and it only runs when acted on (plus one entrance separation on first
 * view); under prefers-reduced-motion the layers sit as a plain stacked
 * list. No WebGL.
 */

type Stage = (typeof engineeringStages)[number];
type System = WebSystem;

export function WebExplodedScene({ systems, stages }: { systems: readonly WebSystem[]; stages: typeof engineeringStages }) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);

  const [active, setActive] = useState(0);
  const [separated, setSeparated] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [running, setRunning] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const system: System | undefined = systems[active];

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setRunning(entry.isIntersecting);
      // One entrance separation when the object first enters the viewport.
      if (entry.isIntersecting) setSeparated(true);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const opened = separated || reduced;

  return (
    <KXLens kind="demo" title={t('The same four stages, stacked: every system type runs through all of them.')}>
      <div className={styles.scene} data-spatial ref={stageRef} data-paused={!running || reduced} data-bare>
        <div className={styles.switches} role="group" aria-label={t('Choose a system type')}>
          {systems.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              className={styles.switchBtn}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            >
              <small dir="ltr">{entry.code}</small>
              {entry.shortName}
            </button>
          ))}
        </div>

        <div className={styles.body}>
          <div className={styles.stackWrap}>
            <div className={styles.stack} data-separated={opened ? '' : undefined} aria-hidden={reduced}>
              {/* Front to back: Interface, Runtime, Data, Delivery. */}
              {[...stages].slice().reverse().map((stage: Stage, index) => {
                const depth = stages.length - 1 - index;
                return (
                  <div
                    key={stage.id}
                    className={styles.layer}
                    style={{ '--depth': depth } as React.CSSProperties}
                  >
                    <span className={styles.layerIndex} dir="ltr">{stage.index}</span>
                    <strong className={styles.layerName} dir="auto">{stage.title}</strong>
                    <span className={styles.layerDetail} dir="auto">{stage.detail}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {system ? (
            <div className={styles.record} aria-live="polite">
              <span className={styles.recordCode} dir="ltr">{system.code} · {system.tagline}</span>
              <strong className={styles.recordName} dir="auto">{system.title}</strong>
              <p className={styles.recordStatement} dir="auto">{system.statement}</p>
              <div className={styles.recordCols}>
                <div>
                  <span className={styles.colLabel}>{t('DISCIPLINES')}</span>
                  <ul className={styles.colList}>
                    {system.disciplines.map((discipline) => (
                      <li key={discipline.label} dir="auto">{discipline.label}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className={styles.colLabel}>{t('ARTEFACTS')}</span>
                  <ul className={styles.colList}>
                    {system.artefacts.slice(0, 4).map((artefact) => (
                      <li key={artefact} dir="auto">{artefact}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <Link href={`/web/${system.slug}`} className={styles.explore}>
                {t('Explore system')} <span aria-hidden="true">↗</span>
              </Link>
              <button
                type="button"
                className={styles.stackBtn}
                aria-pressed={opened}
                onClick={() => setSeparated((value) => !value)}
              >
                {opened ? t('Close the stack') : t('Separate the layers')}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </KXLens>
  );
}
