'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import styles from '../free-ai-universe.module.css';
import type { LivePin } from '../UniverseLiveMap';
import { ProviderGlyph } from '../ProviderGlyph';
import { ChipRow, OfferChip, SearchInput, StatTile } from './shared';
import { OFFER_CLASS_META } from '@/lib/free-ai-universe/classify';
import type { CatalogProvider, FreeOfferClass, UniverseSnapshot, VerificationState } from '@/lib/free-ai-universe/types';

/* The map carries the world-atlas geometry (~700 KB). It streams in after the
   page paints so the first view never waits on it — and a skeleton keeps the
   panel's real space, never a jump. */
const UniverseLiveMap = dynamic(() => import('../UniverseLiveMap').then((mod) => mod.UniverseLiveMap), {
  ssr: false,
  loading: () => <div className={styles.mapStage} aria-hidden="true" />,
});

export type OverviewFilters = {
  query: string;
  setQuery: (value: string) => void;
  classes: Set<FreeOfferClass>;
  toggleClass: (value: FreeOfferClass) => void;
  resetFilters: () => void;
};

type EvidenceRecord = {
  providerName: string;
  claim: string;
  checkedAt: string;
  status: VerificationState;
  sourceUrl: string;
};

/** The access classes the directory rail can filter by, in catalogue order. */
const FILTER_CLASSES: ReadonlyArray<FreeOfferClass> = [
  'FREE_FOREVER',
  'FREE_TIER',
  'TIME_LIMITED_TRIAL',
  'PROMOTIONAL_CREDITS',
  'OPEN_SOURCE_SELF_HOSTED',
  'PAID_ONLY',
];

/**
 * How many latest evidence records the candidacy pool holds. The reading rail
 * renders a subset that is *measured* to fit its real box (see useFittedCount):
 * the list never scrolls, never clips and always labels the slice it shows
 * ("N of M"), linking to Provider discovery for the full evidence. The pool
 * size is therefore an upper bound, not a promise that every record fits.
 */
const EVIDENCE_POOL = 6;

/** Short, honest verification labels for the selected headquarters fact. */
function verificationLabel(fact: CatalogProvider['geo'][number] | undefined): string {
  if (!fact) return 'No HQ fact';
  switch (fact.verification) {
    case 'VERIFIED': return 'Verified';
    case 'CURATED_REVIEW_REQUIRED': return 'Review required';
    case 'STALE': return 'Stale';
    default: return 'Unverified';
  }
}

const VERIFICATION_LABEL: Record<VerificationState, string> = {
  VERIFIED: 'verified source',
  CURATED_REVIEW_REQUIRED: 'source (review required)',
  STALE: 'stale source',
  UNVERIFIED: 'unverified source',
};

/** Compact status wording for the evidence foot (the long chip lives on the tabs that have room for it). */
const STATUS_SHORT: Record<VerificationState, string> = {
  VERIFIED: 'verified',
  CURATED_REVIEW_REQUIRED: 'review required',
  STALE: 'stale',
  UNVERIFIED: 'unverified',
};

function humanise(value: string): string {
  return value.replace(/_/g, ' ').toLowerCase();
}

function EvidenceItem({ row }: Readonly<{ row: EvidenceRecord }>) {
  return <li title={`${VERIFICATION_LABEL[row.status]} · ${row.claim}`}>
    <span className={styles.activityDot} data-verification={row.status} aria-hidden="true" />
    <div className={styles.activityBody}>
      <div className={styles.activityMeta}>
        <strong title={row.providerName}>{row.providerName}</strong>
        <a href={row.sourceUrl} target="_blank" rel="noreferrer" title={`${VERIFICATION_LABEL[row.status]} · checked ${row.checkedAt} · open source in a new tab`}>{row.checkedAt.slice(5)} ↗</a>
      </div>
      <span className={styles.claim}>{row.claim}</span>
    </div>
  </li>;
}

export function OverviewView({ snapshot, markers, selected, onSelect, recentEvidence, filters, latestCheck, onOpenProviders }: Readonly<{
  snapshot: UniverseSnapshot;
  markers: LivePin[];
  selected: CatalogProvider | null;
  onSelect: (id: string) => void;
  recentEvidence: EvidenceRecord[];
  filters: OverviewFilters;
  latestCheck: string | null;
  onOpenProviders: () => void;
}>) {
  const regionFact = selected?.geo.find((fact) => fact.type === 'HEADQUARTERS');
  const selectedRegion = regionFact ? (snapshot.regionRollup.find((row) => row.region === regionFact.region) ?? null) : null;
  const needle = filters.query.trim().toLowerCase();
  const filtered = snapshot.providers.filter((provider) => {
    if (needle && !`${provider.name} ${provider.tagline}`.toLowerCase().includes(needle)) return false;
    if (filters.classes.size > 0 && !provider.offers.some((offer) => filters.classes.has(offer.classification))) return false;
    return true;
  });
  const classCounts = new Map<FreeOfferClass, number>(
    FILTER_CLASSES.map((value) => [value, snapshot.providers.filter((provider) => provider.offers.some((offer) => offer.classification === value)).length]),
  );
  const freePlanClaims = selected
    ? selected.offers.filter((offer) => offer.classification !== 'PAID_ONLY' && offer.classification !== 'UNKNOWN').length
    : 0;
  const modelRecords = selected ? snapshot.models.filter((model) => model.providerId === selected.id).length : 0;
  const isFiltered = needle.length > 0 || filters.classes.size > 0;

  /* —— Evidence fit: measured, never guessed -----------------------------
     Every candidate record is rendered once into a zero-height probe with
     the exact list width. The visible list reports its own client height;
     the count is the prefix of candidates whose measured heights (+ row gap)
     fit inside it. A ResizeObserver re-measures when the viewport, the
     selected provider (which resizes the region panel) or the density of the
     rail changes. The label "N of M" keeps any omission explicit. */
  const pool = useMemo(() => recentEvidence.slice(0, EVIDENCE_POOL), [recentEvidence]);
  const listRef = useRef<HTMLUListElement>(null);
  const probeRef = useRef<HTMLUListElement>(null);
  const [shownCount, setShownCount] = useState(() => Math.min(pool.length, 3));

  useEffect(() => {
    const list = listRef.current;
    const probe = probeRef.current;
    if (!list || !probe) return;
    let cancelled = false;
    /* Single-column layouts let the list size to its content: every pool
       record is shown and the page scrolls instead of slicing the list. */
    const narrow = window.matchMedia('(max-width: 1180px)');
    const measure = () => {
      if (cancelled) return;
      if (narrow.matches) {
        setShownCount(pool.length);
        return;
      }
      const listStyle = getComputedStyle(list);
      const available = list.clientHeight - (Number.parseFloat(listStyle.paddingTop) || 0) - (Number.parseFloat(listStyle.paddingBottom) || 0);
      if (available <= 0) return;
      const gap = Number.parseFloat(getComputedStyle(probe).rowGap) || 0;
      let used = 0;
      let count = 0;
      for (const item of Array.from(probe.children) as HTMLElement[]) {
        const height = item.getBoundingClientRect().height;
        const next = used + (count > 0 ? gap : 0) + height;
        if (next > available + 0.5) break;
        used = next;
        count += 1;
      }
      setShownCount(Math.max(0, Math.min(pool.length, count)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    narrow.addEventListener('change', measure);
    void document.fonts?.ready.then(measure).catch(() => undefined);
    return () => {
      cancelled = true;
      observer.disconnect();
      narrow.removeEventListener('change', measure);
    };
  }, [pool, selected]);

  const shownEvidence = pool.slice(0, shownCount);
  const evidenceStatuses = new Set(shownEvidence.map((row) => row.status));
  const sharedStatus = shownEvidence.length > 0 && evidenceStatuses.size === 1 ? shownEvidence[0].status : null;

  return <div className={styles.stack}>
    <div className={styles.heroBand}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}>KNOUX <span>FREE AI UNIVERSE</span></p>
          <h1>Discover · Connect · <em>Explore the world of free AI</em></h1>
          <p className={styles.heroSub}>Every claim cites an official source.</p>
        </div>
      </header>
      <div className={styles.statRow}>
        <StatTile label="Providers" value={snapshot.metrics.providers} hint="source-backed" accent />
        <StatTile label="Free" value={snapshot.metrics.knownFreeProviders} hint="confirmed" />
        <StatTile label="Offers" value={snapshot.metrics.offers} hint="catalogue" />
        <StatTile label="Review" value={snapshot.metrics.reviewRequired} hint="needs review" />
        <StatTile label="Check" value={latestCheck ? latestCheck.slice(5) : '—'} hint={latestCheck ? 'source' : 'not captured'} />
        <StatTile label="Regions" value={snapshot.metrics.regions} hint="HQ facts" />
      </div>
    </div>

    <aside className={styles.directoryRail} aria-labelledby="providers-heading">
      <header className={styles.directoryHead}>
        <h2 id="providers-heading">Provider directory</h2>
        {isFiltered
          ? <button type="button" dir="ltr" className={styles.directoryCountActive} onClick={filters.resetFilters} title={`Clear the search and access filters — show all ${snapshot.metrics.providers} providers`} aria-label={`Clear filters, ${filtered.length} of ${snapshot.metrics.providers} providers shown`}>{filtered.length}/{snapshot.metrics.providers}<b aria-hidden="true">✕</b></button>
          : <span dir="ltr" className={styles.directoryCount} aria-live="polite" title={`All ${snapshot.metrics.providers} providers are listed`}>{filtered.length} of {snapshot.metrics.providers}</span>}
      </header>
      <SearchInput value={filters.query} onChange={filters.setQuery} placeholder="Search providers…" />
      <div className={styles.directoryChips} role="group" aria-label="Filter providers by access">
        {FILTER_CLASSES.map((value) => {
          const meta = OFFER_CLASS_META[value];
          const pressed = filters.classes.has(value);
          const count = classCounts.get(value) ?? 0;
          return <button key={value} type="button" aria-pressed={pressed} data-tone={meta.tone} className={pressed ? styles.directoryChipActive : styles.directoryChip} onClick={() => filters.toggleClass(value)} title={`${meta.label}: ${count} provider${count === 1 ? '' : 's'} — filter the directory`}>
            <i aria-hidden="true" />{meta.short}<span>{count}</span>
          </button>;
        })}
      </div>
      <ul className={styles.directoryList} aria-label="Providers">
        {filtered.length === 0
          ? <li className={styles.directoryEmpty}>No provider matches the current search and access filters. Clear the filters above to see all {snapshot.metrics.providers} providers.</li>
          : filtered.map((provider) => {
            const primary = provider.offers.find((offer) => offer.classification !== 'PAID_ONLY' && offer.classification !== 'UNKNOWN') ?? provider.offers[0];
            const meta = primary ? OFFER_CLASS_META[primary.classification] : null;
            const isSelected = selected?.id === provider.id;
            const offerCount = `${provider.offers.length} offer record${provider.offers.length === 1 ? '' : 's'}`;
            return <li key={provider.id}>
              <button
                type="button"
                className={isSelected ? styles.directoryRowActive : styles.directoryRow}
                aria-pressed={isSelected}
                data-tone={meta?.tone ?? 'neutral'}
                title={`${provider.name} — ${meta ? meta.label : 'No offer recorded'} · ${offerCount}`}
                onClick={() => onSelect(provider.id)}
              >
                <ProviderGlyph id={provider.id} name={provider.name} size={18} />
                <span className={styles.directoryName}>{provider.name}</span>
                <i className={styles.directoryTone} aria-hidden="true" />
                <span className={styles.directoryOffers} title={offerCount}>{provider.offers.length}</span>
              </button>
            </li>;
          })}
      </ul>
      <footer className={styles.directoryFoot}>
        <p className={styles.railRuntime} title="Managed KNOUX Runtime: no managed runtime found in this deployment; integration not verified.">
          <i aria-hidden="true" />Runtime <span>not verified</span>
        </p>
      </footer>
    </aside>

    <aside className={styles.detailRail} aria-label="Selected headquarters and latest evidence">
      <section className={styles.regionDetail} aria-live="polite">
        {selected ? <>
          <div className={styles.regionTop}>
            <p className={styles.sectionLabel}>Selected provider</p>
            <span className={styles.verifyChip} data-verification={regionFact?.verification ?? 'UNVERIFIED'}>{verificationLabel(regionFact)}</span>
          </div>
          <h2 title={selected.name}>{selected.name}</h2>
          <p className={styles.regionSub}>
            <span title={regionFact ? `${regionFact.label} — headquarters fact` : 'No headquarters fact is recorded for this provider.'}>{regionFact?.label ?? 'No headquarters fact recorded'}</span>
            {regionFact?.region ? <em>{regionFact.region}</em> : null}
          </p>
          <ChipRow>{selected.offers.map((offer) => <OfferChip key={offer.id} classification={offer.classification} />)}</ChipRow>
          <div className={styles.regionStats}>
            <div title="Providers whose recorded headquarters is in this region"><span>In region</span><strong>{selectedRegion ? selectedRegion.providers : '—'}</strong></div>
            <div title="Free-plan claims recorded for this provider"><span>Free plans</span><strong>{freePlanClaims}</strong></div>
            <div title="Canonical model records declared for this provider"><span>Models</span><strong>{modelRecords}</strong></div>
          </div>
          <div className={styles.regionFoot}>
            <span className={styles.regionType} title="Provider type">{humanise(selected.providerType)}</span>
            <button type="button" className={styles.primaryAction} onClick={onOpenProviders}>Open workspace →</button>
          </div>
        </> : <div className={styles.empty}>Select a marker, a directory row or a region to inspect its evidenced facts.</div>}
      </section>

      <section className={styles.evidenceSection} aria-labelledby="activity-heading">
        <header className={styles.evidenceHead}>
          <h2 id="activity-heading">Latest evidence</h2>
          <span dir="ltr" className={styles.evidenceCount} title={`Showing ${shownEvidence.length} of ${recentEvidence.length} latest source records`}>{shownEvidence.length} of {recentEvidence.length}</span>
        </header>
        <ul className={styles.activityList} ref={listRef} aria-label="Latest source records">
          {shownEvidence.map((row) => <EvidenceItem key={row.sourceUrl + row.claim + row.checkedAt} row={row} />)}
        </ul>
        <footer className={styles.evidenceFoot}>
          {sharedStatus
            ? <span className={styles.evidenceStatus} data-verification={sharedStatus} title={`Every shown record is a ${VERIFICATION_LABEL[sharedStatus]} record`}><i aria-hidden="true" />{STATUS_SHORT[sharedStatus]}</span>
            : <span className={styles.evidenceFootNote}>{shownEvidence.length === 0 ? 'No source record fits this rail' : 'Mixed verification states'}</span>}
          <button type="button" className={styles.textButton} onClick={onOpenProviders}>All evidence →</button>
        </footer>
        <div className={styles.evidenceProbe} aria-hidden="true">
          <ul className={`${styles.activityList} ${styles.activityProbe}`} ref={probeRef}>
            {pool.map((row) => <EvidenceItem key={`probe:${row.sourceUrl}${row.claim}${row.checkedAt}`} row={row} />)}
          </ul>
        </div>
      </section>
    </aside>

    <section className={styles.mapCard} aria-labelledby="map-heading">
      <div className={styles.cardHead}>
        <div><h2 id="map-heading">Provider map</h2><p title="Headquarters facts — curated company seats, not inference locations">HQ facts (curated)</p></div>
        <div className={styles.mapMeta}>
          <span dir="ltr" title={`${markers.length} mapped headquarters, ${snapshot.metrics.regions} recorded regions`}>{markers.length} markers · {snapshot.metrics.regions} regions</span>
        </div>
      </div>
      <UniverseLiveMap pins={markers} activeId={selected?.id ?? null} onSelect={onSelect} />
      <footer className={styles.mapFoot}>
        <div className={styles.regionChips} role="group" aria-label="Explore providers by region">
          {snapshot.regionRollup.map((row) => {
            const active = regionFact?.region === row.region;
            return <button
              key={row.region}
              type="button"
              aria-pressed={active}
              className={active ? styles.regionChipActive : styles.regionChip}
              title={`${row.region}: ${row.providers} provider${row.providers === 1 ? '' : 's'} · ${row.offers} recorded offer${row.offers === 1 ? '' : 's'}`}
              onClick={() => { const first = snapshot.providers.find((provider) => provider.geo.some((fact) => fact.region === row.region)); if (first) onSelect(first.id); }}
            >
              <i aria-hidden="true" />{row.region}<b>{row.providers}</b>
            </button>;
          })}
        </div>
        <p className={styles.mapLegend} title="HQ markers show curated company headquarters — never inference locations.">HQ seats — not inference sites.</p>
      </footer>
    </section>
  </div>;
}
