'use client';

import Link from 'next/link';
import styles from '../free-ai-universe.module.css';
import { UniverseWorldMap, type MapMarker } from '../UniverseWorldMap';
import { ProviderGlyph } from '../ProviderGlyph';
import { ChipRow, OfferChip, OrbitMark, SearchInput, StatTile, VerificationChip } from './shared';
import { weakestVerification } from '@/lib/free-ai-universe/classify';
import type { CatalogProvider, FreeOfferClass, UniverseSnapshot, VerificationState } from '@/lib/free-ai-universe/types';

export type OverviewFilters = {
  query: string;
  setQuery: (value: string) => void;
  classes: Set<FreeOfferClass>;
  toggleClass: (value: FreeOfferClass) => void;
  resetFilters: () => void;
};

export function OverviewView({ snapshot, markers, selected, onSelect, recentEvidence, filters, latestCheck }: Readonly<{
  snapshot: UniverseSnapshot;
  markers: MapMarker[];
  selected: CatalogProvider | null;
  onSelect: (id: string) => void;
  recentEvidence: Array<{ providerName: string; claim: string; checkedAt: string; status: VerificationState; sourceUrl: string }>;
  filters: OverviewFilters;
  latestCheck: string | null;
}>) {
  const regionFact = selected?.geo.find((fact) => fact.type === 'HEADQUARTERS');
  const filtered = snapshot.providers.filter((provider) => {
    const needle = filters.query.trim().toLowerCase();
    if (needle && !`${provider.name} ${provider.tagline}`.toLowerCase().includes(needle)) return false;
    if (filters.classes.size > 0 && !provider.offers.some((offer) => filters.classes.has(offer.classification))) return false;
    return true;
  });
  const selectedRegion = regionFact ? (snapshot.regionRollup.find((row) => row.region === regionFact.region) ?? null) : null;

  return <div className={styles.stack}>
    <div className={styles.heroBand}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}>KNOUX <span>FREE AI UNIVERSE</span></p>
          <h1>Discover · Connect · <em>Explore the world of free AI</em></h1>
          <p className={styles.heroSub}>Free providers, hosted models, trials, credits and self-hosted runtimes — every claim cites an official source, and its verification state is shown rather than assumed.</p>
        </div>
        <div className={styles.heroMark} aria-hidden="true"><OrbitMark size={78} /></div>
      </header>
      <div className={styles.statRow}>
        <StatTile label="Providers" value={snapshot.metrics.providers} hint="in the source-backed catalogue" accent />
        <StatTile label="Free" value={snapshot.metrics.knownFreeProviders} hint="weakest evidence VERIFIED" />
        <StatTile label="Offers" value={snapshot.metrics.offers} hint="free-access records" />
        <StatTile label="Review" value={snapshot.metrics.reviewRequired} hint="curated or stale, not confirmed" />
        <StatTile label="Check" value={latestCheck ? latestCheck.slice(5) : '—'} hint={latestCheck ? `latest source date ${latestCheck}` : 'latest captured source date'} />
        <StatTile label="Regions" value={snapshot.metrics.regions} hint="headquarters facts only" />
      </div>
    </div>

    <div className={styles.overviewGrid}>
      <div className={styles.railColumn}>
        <section className={styles.card} aria-labelledby="region-heading">
          <header className={styles.cardHead}><div><p>Worldwide discovery</p><h2 id="region-heading">Explore by region</h2></div><span aria-hidden="true">🌐</span></header>
          <ul className={styles.regionList}>
            {snapshot.regionRollup.map((row) => <li key={row.region}><button type="button" aria-pressed={regionFact?.region === row.region} onClick={() => { const first = snapshot.providers.find((provider) => provider.geo.some((fact) => fact.region === row.region)); if (first) onSelect(first.id); }}><span className={styles.regionName}><i className={styles.dotOn} aria-hidden="true" />{row.region}</span><small dir="ltr">{row.providers} providers · {row.offers} offers</small></button></li>)}
          </ul>
        </section>

        <section className={styles.card} aria-labelledby="filters-heading">
          <header className={styles.cardHead}><div><p>Refine the catalogue</p><h2 id="filters-heading">Filters</h2></div><button type="button" className={styles.textButton} onClick={filters.resetFilters}>Reset</button></header>
          <div className={styles.toggleList}>
            <label className={styles.checkRow}><input type="checkbox" checked={filters.classes.has('FREE_FOREVER')} onChange={() => filters.toggleClass('FREE_FOREVER')} /><span className={styles.dotGreen} aria-hidden="true" />Free forever</label>
            <label className={styles.checkRow}><input type="checkbox" checked={filters.classes.has('FREE_TIER')} onChange={() => filters.toggleClass('FREE_TIER')} /><span className={styles.dotGreen} aria-hidden="true" />Free tier</label>
            <label className={styles.checkRow}><input type="checkbox" checked={filters.classes.has('TIME_LIMITED_TRIAL')} onChange={() => filters.toggleClass('TIME_LIMITED_TRIAL')} /><span className={styles.dotAmber} aria-hidden="true" />Time-limited trial</label>
            <label className={styles.checkRow}><input type="checkbox" checked={filters.classes.has('PROMOTIONAL_CREDITS')} onChange={() => filters.toggleClass('PROMOTIONAL_CREDITS')} /><span className={styles.dotViolet} aria-hidden="true" />Promotional credits</label>
            <label className={styles.checkRow}><input type="checkbox" checked={filters.classes.has('OPEN_SOURCE_SELF_HOSTED')} onChange={() => filters.toggleClass('OPEN_SOURCE_SELF_HOSTED')} /><span className={styles.dotViolet} aria-hidden="true" />Open source / self-hosted</label>
            <label className={styles.checkRow}><input type="checkbox" checked={filters.classes.has('PAID_ONLY')} onChange={() => filters.toggleClass('PAID_ONLY')} /><span className={styles.dotGrey} aria-hidden="true" />Paid only</label>
          </div>
        </section>

        <section className={styles.runtimePanel} aria-labelledby="runtime-heading">
          <header className={styles.cardHead}><div><p>Managed runtime</p><h2 id="runtime-heading">KNOUX Runtime</h2></div></header>
          <div className={styles.runtimeBody}>
            <span className={styles.runtimeDot} aria-hidden="true" />
            <div><strong>Integration not verified</strong><small>The managed runtime identity was not found in this deployment. No shared credential or “24h” access is claimed until a real provider route is proven.</small></div>
          </div>
        </section>
      </div>

      <section className={styles.mapCard} aria-labelledby="map-heading">
        <div className={styles.cardHead}><div><p>Headquarters facts (curated)</p><h2 id="map-heading">Provider map</h2></div><span>{markers.length} markers · {snapshot.metrics.regions} regions</span></div>
        <UniverseWorldMap markers={markers} selectedId={selected?.id ?? null} onSelect={onSelect} />
      </section>

      <div className={styles.railColumn}>
        <section className={styles.regionDetail} aria-live="polite">
          {selected ? <>
            <p className={styles.sectionLabel}>Region detail</p>
            <h2>{regionFact?.label ?? selected.name}</h2>
            <ChipRow>{selected.offers.map((offer) => <OfferChip key={offer.id} classification={offer.classification} />)}</ChipRow>
            <div className={styles.regionStats}>
              <div><span>Providers here</span><strong>{selectedRegion?.providers ?? 1}</strong></div>
              <div><span>Free-plan claims</span><strong>{selected.offers.filter((offer) => offer.classification !== 'PAID_ONLY' && offer.classification !== 'UNKNOWN').length}</strong></div>
              <div><span>Model records</span><strong>{snapshot.models.filter((model) => model.providerId === selected.id).length}</strong></div>
              <div><span>Verification</span><strong>{verificationLabel(regionFact)}</strong></div>
              
            </div>
            <p className={styles.detailNote}>A headquarters marker is not an inference location. Only facts with a source are shown, and a fact that still needs review says so.</p>
            <Link className={styles.primaryAction} href={`/build/free-ai-universe?provider=${selected.id}`}>Explore provider →</Link>
          </> : <div className={styles.empty}>Select a marker or region to inspect its evidenced facts.</div>}
        </section>

        <section className={styles.card} aria-labelledby="activity-heading">
          <header className={styles.cardHead}><div><p>Provenance</p><h2 id="activity-heading">Latest evidence</h2></div></header>
          <ul className={styles.activityList}>
            {recentEvidence.map((row) => <li key={row.sourceUrl + row.claim + row.checkedAt}><span className={styles.activityDot} aria-hidden="true" /><div><strong>{row.providerName}</strong><span>{row.claim}</span><small>{row.checkedAt} · <a href={row.sourceUrl} target="_blank" rel="noreferrer">{VERIFICATION_LABEL[row.status]}</a></small></div></li>)}
          </ul>
        </section>
      </div>
    </div>

    <section className={styles.providerSection} aria-labelledby="providers-heading">
      <div className={styles.sectionBar}>
        <div className={styles.sectionTabs} role="tablist" aria-label="Filter providers by access">
          <button type="button" role="tab" aria-selected={filters.classes.size === 0} className={filters.classes.size === 0 ? styles.sectionTabActive : styles.sectionTab} onClick={filters.resetFilters}>All providers <span>{snapshot.metrics.providers}</span></button>
          <button type="button" role="tab" aria-selected={filters.classes.has('FREE_FOREVER')} className={filters.classes.has('FREE_FOREVER') ? styles.sectionTabActive : styles.sectionTab} onClick={() => filters.toggleClass('FREE_FOREVER')}>Free forever</button>
          <button type="button" role="tab" aria-selected={filters.classes.has('FREE_TIER')} className={filters.classes.has('FREE_TIER') ? styles.sectionTabActive : styles.sectionTab} onClick={() => filters.toggleClass('FREE_TIER')}>Free tier</button>
          <button type="button" role="tab" aria-selected={filters.classes.has('TIME_LIMITED_TRIAL')} className={filters.classes.has('TIME_LIMITED_TRIAL') ? styles.sectionTabActive : styles.sectionTab} onClick={() => filters.toggleClass('TIME_LIMITED_TRIAL')}>Trials</button>
          <button type="button" role="tab" aria-selected={filters.classes.has('OPEN_SOURCE_SELF_HOSTED')} className={filters.classes.has('OPEN_SOURCE_SELF_HOSTED') ? styles.sectionTabActive : styles.sectionTab} onClick={() => filters.toggleClass('OPEN_SOURCE_SELF_HOSTED')}>Self-hosted</button>
          <button type="button" role="tab" aria-selected={filters.classes.has('PROMOTIONAL_CREDITS')} className={filters.classes.has('PROMOTIONAL_CREDITS') ? styles.sectionTabActive : styles.sectionTab} onClick={() => filters.toggleClass('PROMOTIONAL_CREDITS')}>Credits</button>
        </div>
        <SearchInput value={filters.query} onChange={filters.setQuery} placeholder="Search providers…" />
      </div>
      <h2 id="providers-heading" className={styles.visuallyHiddenHeading}>Provider directory</h2>
      <div className={styles.providerCards}>
        {filtered.slice(0, 12).map((provider) => {
          const primary = provider.offers.find((offer) => offer.classification !== 'PAID_ONLY' && offer.classification !== 'UNKNOWN') ?? provider.offers[0];
          const api = provider.offers.some((offer) => offer.apiIncluded === true) ? 'ok' : provider.offers.every((offer) => offer.apiIncluded === false) ? 'dim' : 'warn';
          return <article key={provider.id} className={styles.providerCard}>
            <div className={styles.providerCardTop}><ProviderGlyph id={provider.id} name={provider.name} size={36} /><div className={styles.cardIdentity}><h3>{provider.name}</h3><p>{provider.providerType.replace(/_/g, ' ').toLowerCase()}</p></div><span className={styles.cardCount} title={`${provider.offers.length} offer records`}>{provider.offers.length}</span></div>
            <div className={styles.chipRow}>{primary ? <OfferChip classification={primary.classification} /> : null}{primary?.evidence.length ? <VerificationChip status={weakestVerification(primary.evidence.map((record) => record.status))} /> : null}</div>
            <div className={styles.providerCardFoot}>
              <span className={styles.factPill} data-tone={api} title={api === 'ok' ? 'API available' : api === 'dim' ? 'No API' : 'API not stated'}>API</span>
              <span className={styles.factPill} data-tone={provider.registeredAdapter ? 'ok' : 'dim'} title={provider.registeredAdapter ? 'Registered adapter' : 'Not in the canonical registry'}>{provider.registeredAdapter ? 'ADAPTER' : 'NO ADAPTER'}</span>
              <button type="button" className={styles.cardAction} onClick={() => onSelect(provider.id)}>Connect →</button>
            </div>
          </article>;
        })}
      </div>
    </section>
  </div>;
}

function verificationLabel(fact: CatalogProvider['geo'][number] | undefined): string {
  if (!fact) return '—';
  switch (fact.verification) {
    case 'VERIFIED': return 'Verified';
    case 'CURATED_REVIEW_REQUIRED': return 'Review required';
    case 'STALE': return 'Stale';
    default: return 'Unverified';
  }
}

const VERIFICATION_LABEL: Record<VerificationState, string> = { VERIFIED: 'verified source', CURATED_REVIEW_REQUIRED: 'source (review required)', STALE: 'stale source', UNVERIFIED: 'unverified' };
