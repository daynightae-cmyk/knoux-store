'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { GrowthChannelSlug, GrowthModule } from '@/data/growth';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { CrawlerScene } from '@/components/growth/seo/CrawlerScene';
import { GoogleAdsScene } from '@/components/growth/google-ads/GoogleAdsScene';
import { MetaAdsScene } from '@/components/growth/meta-ads/MetaAdsScene';
import { SocialScene } from '@/components/growth/social/SocialScene';
import { ContentScene } from '@/components/growth/content/ContentScene';
import styles from './channel-workbench.module.css';

const text = {
  en: { title: 'Channel modules', setup: 'Setup', ongoing: 'Ongoing', activities: 'Included activities', action: 'Start a growth brief', stations: 'stations around the scene', record: 'Selected module' },
  ar: { title: 'وحدات القناة', setup: 'إعداد', ongoing: 'تشغيل مستمر', activities: 'الأنشطة المتضمَّنة', action: 'ابدأ موجز النمو', stations: 'محطة حول المشهد', record: 'الوحدة المختارة' },
  ur: { title: 'چینل ماڈیولز', setup: 'ابتدائی ترتیب', ongoing: 'مسلسل کام', activities: 'شامل سرگرمیاں', action: 'ترقی کا بریف شروع کریں', stations: 'منظر کے گرد اسٹیشن', record: 'منتخب ماڈیول' },
};

const FEATURED_MODULE: Record<GrowthChannelSlug, string> = {
  'google-ads': 'growth-search-campaign',
  'meta-ads': 'growth-social-campaign',
  social: 'growth-content-production',
  content: 'growth-content-production',
  seo: 'growth-technical-seo',
};

/**
 * Channel workbench (v2 brief, §Growth).
 *
 * The channel's own hero scene keeps the stage; every real service module is a
 * station wired to it, and the selected station's record opens in the panel
 * under the scene. The featured module is the default, so a channel page never
 * lands on an empty stage. Selecting a station only swaps the record — the
 * scene is rendered once and is never remounted by the choice.
 */
export function ChannelWorkbench({ channel, modules }: { channel: GrowthChannelSlug; modules: readonly GrowthModule[] }) {
  const copy = text[useSiteLanguage()];
  const featuredId = FEATURED_MODULE[channel];
  const [selectedId, select] = useState(featuredId);
  const current = modules.find((module) => module.id === selectedId) ?? modules.find((module) => module.id === featuredId) ?? modules[0];
  if (!current) return null;

  return (
    <section className={`shell ${styles.workbench}`} data-channel={channel} aria-labelledby="channel-workbench-title">
      <header className={styles.head}>
        <h2 id="channel-workbench-title">{copy.title}</h2>
        <span className={styles.count}>
          {String(modules.length).padStart(2, '0')} {copy.stations}
        </span>
      </header>
      <div className={styles.layout}>
        <div className={styles.stageCol}>
          <div className={styles.scene}>
            {channel === 'seo' ? <CrawlerScene bare />
              : channel === 'google-ads' ? <GoogleAdsScene bare />
                : channel === 'meta-ads' ? <MetaAdsScene bare />
                  : channel === 'social' ? <SocialScene bare />
                    : channel === 'content' ? <ContentScene bare />
                      : null}
          </div>
          <div className={styles.record} id="channel-module-preview" aria-live="polite" aria-atomic="true" aria-label={copy.record}>
            <div className={styles.recordHead}>
              <span className={styles.kind}>{current.code} · {current.setup ? copy.setup : copy.ongoing}</span>
            </div>
            <h3>{current.name}</h3>
            <p>{current.statement}</p>
            <h4>{copy.activities}</h4>
            <ul>{current.activities.map((activity) => <li key={activity}>{activity}</li>)}</ul>
          </div>
        </div>
        <div className={styles.rail}>
          <div className={styles.stations} role="group" aria-labelledby="channel-workbench-title">
            {modules.map((module) => {
              const active = module.id === current.id;
              return (
                <button
                  key={module.id}
                  type="button"
                  aria-pressed={active}
                  aria-controls="channel-module-preview"
                  onClick={() => select(module.id)}
                >
                  <span className={styles.node} aria-hidden="true" />
                  <span className={styles.code}>{module.code}</span>
                  <strong>{module.name}</strong>
                </button>
              );
            })}
          </div>
          <Link className={styles.action} href="/contact?requestType=growth">{copy.action} <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  );
}
