'use client';

import { useEffect, useRef, useState } from 'react';
import { KXLens } from '@/components/KXLens';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './GoogleAdsScene.module.css';

/**
 * GoogleAdsScene — the Google Ads channel's hero scene (v2 brief, §Growth):
 * a search page that separates into three real layers — QUERY, AD, LANDING —
 * stacked in depth. Typing a query rewrites the demonstration ad's headline
 * live, showing how paid search binds one intent to one message to one
 * destination.
 *
 * Truth contract: the structural facts on the layers are this channel's real
 * published practice (G-03 Search Campaign Setup, G-08 Landing Experience
 * Integration, GR-01 outputs). The typed query and the ad that mirrors it are
 * a demonstration on the badged توضيحي stage — nothing is sent anywhere, no
 * campaign exists, no performance is implied.
 *
 * Motion contract (v2): the layer separation is the one 600ms
 * cubic-bezier(.2,.8,.2,1) move; under prefers-reduced-motion the layers sit
 * as a plain stacked list with no 3D. No WebGL.
 */

const QUERY_LAYERS = [
  { id: 'query', label: 'QUERY' },
  { id: 'ad', label: 'AD' },
  { id: 'landing', label: 'LANDING' },
] as const;

type LayerId = (typeof QUERY_LAYERS)[number]['id'];

const QUERY_FACTS = ['Keyword research and intent grouping', 'Negative keyword architecture'];
const AD_FACTS = ['Responsive search ad copy', 'Ad copy built per intent group'];
const LANDING_FACTS = ['Landing page message alignment', 'Mobile path verification', 'Tracking and event wiring'];

const DEMO_FALLBACK = 'industrial software studio';

export function GoogleAdsScene({ bare = false }: { bare?: boolean }) {
  const language = useSiteLanguage();
  const t = (en: string) => translatedSiteCopy(en, language);

  const [layer, setLayer] = useState<LayerId>('ad');
  const [query, setQuery] = useState('');
  const [reduced, setReduced] = useState(false);
  const [running, setRunning] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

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
    const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The demonstration headline: the visitor's own typed intent, or a neutral
  // fallback while untouched. It never claims to be a live campaign.
  const adHeadline = query.trim() || DEMO_FALLBACK;
  const exploded = reduced ? layer !== 'ad' : layer !== 'ad' && running;

  return (
    <KXLens kind="demo" title={t('One intent, three layers: query, ad, destination.')}>
      <div className={styles.scene} data-spatial ref={stageRef} data-paused={!running || reduced} data-bare={bare || undefined}>
        <div className={styles.stage} data-layer={layer}>
          {[...QUERY_LAYERS].reverse().map(({ id, label }) => {
            const isAd = id === 'ad';
            const facts = id === 'query' ? QUERY_FACTS : isAd ? AD_FACTS : LANDING_FACTS;
            const depth = QUERY_LAYERS.findIndex((entry) => entry.id === id);
            return (
              <div
                key={id}
                className={styles.layer}
                data-layer={id}
                data-open={layer === id || undefined}
                style={{ '--depth': depth } as React.CSSProperties}
              >
                <span className={styles.layerTag} dir="ltr">{label}</span>
                {id === 'query' ? (
                  <label className={styles.queryField}>
                    <span className={styles.queryLabel}>{t('Type an intent to see the layer bind')}</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={query}
                      maxLength={60}
                      placeholder={DEMO_FALLBACK}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                  </label>
                ) : null}
                {isAd ? (
                  <div className={styles.adDraft}>
                    <span className={styles.adSponsored} dir="ltr">Sponsored · demonstration</span>
                    <strong className={styles.adHeadline} dir="ltr">{adHeadline}</strong>
                    <span className={styles.adSite} dir="ltr">knoux.store</span>
                  </div>
                ) : null}
                {id === 'landing' ? (
                  <span className={styles.landingPath} dir="ltr">/web/landing</span>
                ) : null}
                <ul className={styles.facts}>
                  {facts.map((fact) => (
                    <li key={fact} dir="auto">{fact}</li>
                  ))}
                </ul>
              </div>
            );
          })}
          <div className={styles.depthNote} aria-hidden="true">
            {exploded ? <span className={styles.depthBeam} /> : null}
          </div>
        </div>

        <div className={styles.readout}>
          <span className={styles.status} aria-live="polite">
            <span className={styles.dot} aria-hidden="true" />
            {exploded
              ? t('Layers separated: the query, the ad that answers it, the destination that receives it.')
              : t('Layers assembled: one intent bound to one message and one destination.')}
          </span>
          <div className={styles.controls} role="group" aria-label={t('Choose a layer')}>
            {QUERY_LAYERS.map(({ id, label }) => (
              <button key={id} type="button" className={styles.layerBtn} aria-pressed={layer === id} onClick={() => setLayer(id)} dir="ltr">
                {label}
              </button>
            ))}
          </div>
          <p className={styles.note}>
            {t('A demonstration of structure, not a campaign: the typed query stays in this browser and the facts listed are the channel\'s published practice.')}
          </p>
        </div>
      </div>
    </KXLens>
  );
}
