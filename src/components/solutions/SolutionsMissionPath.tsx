'use client';

import Link from 'next/link';
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { Solution, SolutionGroup } from '@/data/solutions';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import styles from './SolutionsMissionPath.module.css';

export type MissionRecord = Solution & { entityLinks: { id: string; name: string; route: string }[] };

type GroupFilter = 'all' | SolutionGroup;
const GROUP_FILTERS: readonly GroupFilter[] = ['all', 'launch', 'build', 'operate', 'reach'];
const GROUP_LABEL: Record<GroupFilter, string> = {
  all: 'All groups',
  launch: 'Start',
  build: 'Build',
  operate: 'Operate',
  reach: 'Reach',
};

/**
 * Route-owned evolution of MissionPath; shared division and homepage scenes stay intact.
 *
 * Selection follows an explicit act — a click, or a key that moves between
 * stations. It deliberately does not follow `mouseenter`, so scrolling a touch
 * screen or sweeping a pointer never rewrites the handoff underneath someone.
 * Arrow keys, Home and End move focus and selection together, and the group
 * filter (all / start / build / operate / reach) narrows the station list
 * without hiding the handoff. In the default `all` state every mission is a
 * station, exactly as published.
 *
 * Every label comes from the shared site-copy catalogue, so the Arabic and
 * Urdu interfaces do not leave the mission controls in English.
 */
export function SolutionsMissionPath({ missions }: { missions: MissionRecord[] }) {
  const language = useSiteLanguage();
  const t = (source: string) => translatedSiteCopy(source, language);
  const [group, setGroup] = useState<GroupFilter>('all');
  const [activeSlug, setActiveSlug] = useState(missions[0]?.slug ?? '');
  const [layerIndex, setLayerIndex] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const visible = useMemo(
    () => (group === 'all' ? missions : missions.filter((mission) => mission.group === group)),
    [group, missions],
  );
  const activeIndex = Math.max(0, visible.findIndex((mission) => mission.slug === activeSlug));
  const selected = visible[activeIndex] ?? visible[0] ?? missions[0];
  const layer = selected.core[layerIndex] ?? selected.core[0];
  if (!selected) return null;

  const select = (index: number) => {
    const next = visible[index];
    if (!next) return;
    setActiveSlug(next.slug);
    setLayerIndex(0);
  };
  const pickGroup = (next: GroupFilter) => {
    if (next === group) return;
    const filtered = next === 'all' ? missions : missions.filter((mission) => mission.group === next);
    // Keep the current mission if it survives the filter; otherwise land on its first station.
    if (!filtered.some((mission) => mission.slug === activeSlug)) {
      setActiveSlug(filtered[0]?.slug ?? missions[0]?.slug ?? '');
    }
    setLayerIndex(0);
    setGroup(next);
  };
  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? (index + 1) % visible.length : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? (index + visible.length - 1) % visible.length : event.key === 'Home' ? 0 : event.key === 'End' ? visible.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    select(next);
    buttons.current[next]?.focus();
  };
  const linksFor = (ids: string[]) => selected.entityLinks.filter((entity) => ids.includes(entity.id));
  const groupLabel = t(GROUP_LABEL[group]);
  const busy = (source: string) => t(source);

  return (
    <div className={`mission-path ${styles.path}`}>
      <div className={styles.rail}>
        <div className={styles.filters} role="group" aria-label={t('Filter missions by business group')}>
          {GROUP_FILTERS.map((entry) => {
            const count = entry === 'all' ? missions.length : missions.filter((mission) => mission.group === entry).length;
            return (
              <button
                key={entry}
                type="button"
                className={styles.filter}
                aria-pressed={group === entry}
                onClick={() => pickGroup(entry)}
              >
                <span>{t(GROUP_LABEL[entry])}</span>
                <small>{String(count).padStart(2, '0')}</small>
              </button>
            );
          })}
        </div>

        <nav className={styles.missions} aria-label={t('Choose a business mission')}>
          <p className={styles.label}>{t('Choose a mission')}</p>
          {visible.map((mission, index) => (
            <button
              className={`mission-path__station ${styles.station}`}
              key={mission.id}
              data-knoux-context={`/solutions/${mission.slug}`}
              type="button"
              aria-pressed={index === activeIndex}
              aria-controls="solution-handoff"
              ref={(node) => {
                buttons.current[index] = node;
              }}
              onClick={() => select(index)}
              onKeyDown={(event) => navigate(event, index)}
            >
              <span className={styles.node} aria-hidden="true" />
              <small>{mission.code}</small>
              <strong>{mission.title}</strong>
            </button>
          ))}
        </nav>
      </div>

      <section id="solution-handoff" data-knoux-context={`/solutions/${selected.slug}`} className={styles.handoff} aria-labelledby="selected-mission-title">
        <header className={styles.need}>
          <span className={styles.label}>{t('MISSION')} {selected.index} / {groupLabel.toUpperCase()}</span>
          <h2 id="selected-mission-title">{selected.title}</h2>
          <p>{selected.objective}</p>
        </header>
        <div className={styles.layers}>
          <div className={styles.diagram} data-mission-group={selected.group}>
            <div className={styles.core} aria-hidden="true">
              <span>{selected.code}</span>
            </div>
            <div className={styles.layerRail} role="group" aria-label={busy('Core architecture layers')}>
              {selected.core.map((entry, index) => (
                <button key={entry.label} type="button" aria-pressed={layerIndex === index} aria-controls="solution-layer-detail" onClick={() => setLayerIndex(index)}>
                  <span className={styles.layerNode} aria-hidden="true" />
                  <strong>{entry.label}</strong>
                </button>
              ))}
            </div>
          </div>
          <div id="solution-layer-detail" className={styles.layerDetail} aria-live="polite" aria-atomic="true">
            <h3>{layer.label}</h3>
            <p>{layer.because}</p>
            <nav aria-label={`${layer.label} — ${busy('documented systems and services')}`}>
              {linksFor(layer.entityIds).map((entity) => (
                <Link key={entity.id} href={entity.route}>
                  {entity.name} <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
        <details className={styles.optional} key={selected.id}>
          <summary>
            {t('Optional paths')} <span>{selected.optional.length} / {t('DEPENDS ON YOUR NEED')}</span>
          </summary>
          <div>
            {selected.optional.map((entry) => (
              <section key={entry.label}>
                <h4>{entry.label}</h4>
                <p>{entry.because}</p>
                {linksFor(entry.entityIds).map((entity) => (
                  <Link key={entity.id} href={entity.route}>
                    {entity.name} <span aria-hidden="true">↗</span>
                  </Link>
                ))}
              </section>
            ))}
          </div>
        </details>
        <footer className={styles.next}>
          <div>
            <span className={styles.label}>{t('Next step')}</span>
            <p>{selected.nextStep}</p>
          </div>
          <Link href={`/solutions/${selected.slug}`} className={styles.cta}>
            {t('Explore this mission')} <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </section>
    </div>
  );
}
