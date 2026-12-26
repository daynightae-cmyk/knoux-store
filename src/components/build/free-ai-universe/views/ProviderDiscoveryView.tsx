'use client';

import Link from 'next/link';
import styles from '../free-ai-universe.module.css';
import { ProviderGlyph } from '../ProviderGlyph';
import { Breadcrumb, ChipRow, OfferChip, SearchInput, StatTile, VerificationChip } from './shared';
import { OFFER_CLASS_META, strongestConfidence, weakestVerification } from '@/lib/free-ai-universe/classify';
import type { CatalogProvider, FreeOfferClass, UniverseSnapshot } from '@/lib/free-ai-universe/types';

type DetailTab = 'overview' | 'models' | 'plan' | 'guide' | 'stats';

const DETAIL_TABS: ReadonlyArray<readonly [DetailTab, string]> = [
  ['overview', 'Overview'],
  ['models', 'Offers'],
  ['plan', 'Free plan'],
  ['guide', 'Setup guide'],
  ['stats', 'Statistics'],
];

function triState(value: boolean | null): string {
  if (value == null) return 'Unknown';
  return value ? 'Yes' : 'No';
}

function dailyLimit(value: number | null): string {
  if (value == null) return 'Not substantiated';
  return `${value}/day`;
}

function humanise(value: string): string {
  return value.replace(/_/g, ' ').toLowerCase();
}

/**
 * Aggregate a tri-state fact across a provider's offers.
 *
 * "Yes" needs one offer that states yes; "No" needs every offer to state no;
 * anything else is not stated. Treating null as "No" is the exact substitution
 * the catalogue must not make.
 */
function aggregateTriState(offers: readonly { apiIncluded: boolean | null }[], key: 'apiIncluded'): 'Yes' | 'No' | 'Not stated' {
  if (offers.some((offer) => offer[key] === true)) return 'Yes';
  if (offers.length > 0 && offers.every((offer) => offer[key] === false)) return 'No';
  return 'Not stated';
}

function ProviderCard({ provider, selected, onSelect }: Readonly<{ provider: CatalogProvider; selected: boolean; onSelect: (id: string) => void }>) {
  const primary = provider.offers.find((offer) => offer.classification !== 'PAID_ONLY' && offer.classification !== 'UNKNOWN') ?? provider.offers[0];
  const offerCount = `${provider.offers.length} offer${provider.offers.length === 1 ? '' : 's'}`;
  const apiState = aggregateTriState(provider.offers, 'apiIncluded');
  const apiLabel = apiState === 'Yes' ? 'API available' : apiState === 'No' ? 'No API' : 'API not stated';
  const connectionLabel = provider.registeredAdapter ? 'Registered adapter' : 'Not in the canonical registry';
  const confidence = strongestConfidence(provider.offers);
  return <article className={selected ? styles.providerCardSelected : styles.providerCard}>
    <div className={styles.providerCardTop}>
      <ProviderGlyph id={provider.id} name={provider.name} size={40} />
      <div className={styles.cardIdentity}><h3 title={provider.name}>{provider.name}</h3><p>{humanise(provider.providerType)}</p></div>
      <span className={styles.cardCount} title={offerCount}>{provider.offers.length}</span>
    </div>
    <div className={styles.chipRow}>
      {primary ? <OfferChip classification={primary.classification} /> : null}
      {primary?.evidence.length ? <span title={`${confidence} confidence`}><VerificationChip status={weakestVerification(primary.evidence.map((record) => record.status))} /></span> : null}
    </div>
    <p className={styles.cardTagline} title={provider.tagline}>{provider.tagline}</p>
    <div className={styles.providerCardFoot}>
      <span className={styles.factPill} data-tone={apiState === 'Yes' ? 'ok' : apiState === 'No' ? 'dim' : 'warn'} title={apiLabel}>API</span>
      <span className={styles.factPill} data-tone={provider.registeredAdapter ? 'ok' : 'dim'} title={connectionLabel}>{provider.registeredAdapter ? 'ADAPTER' : 'NO ADAPTER'}</span>
      <button type="button" className={styles.cardAction} aria-pressed={selected} onClick={() => onSelect(provider.id)}>{selected ? 'Selected' : 'Details'} →</button>
    </div>
  </article>;
}

function PlanPanel({ provider }: Readonly<{ provider: CatalogProvider }>) {
  return <>{provider.offers.map((offer) => <div key={offer.id} className={styles.offerBlock}>
    <ChipRow><OfferChip classification={offer.classification} />{offer.evidence.length ? <VerificationChip status={weakestVerification(offer.evidence.map((record) => record.status))} /> : null}</ChipRow>
    <p>{offer.summary}</p>
    <dl className={styles.factList}>
      <dt>Access scope</dt><dd>{humanise(offer.accessScope)}</dd>
      <dt>API included</dt><dd>{triState(offer.apiIncluded)}</dd>
      <dt>Card required</dt><dd>{triState(offer.cardRequired)}</dd>
      <dt>Daily limit</dt><dd>{dailyLimit(offer.requestsPerDay)}</dd>
    </dl>
    <ul className={styles.evidenceList}>{offer.evidence.map((record) => <li key={record.id}>
      <a href={record.sourceUrl} target="_blank" rel="noreferrer">{humanise(record.sourceType)}</a>
      <small>{record.checkedAt} · {record.confidence} confidence</small>
    </li>)}</ul>
  </div>)}</>;
}

function GuidePanel({ provider }: Readonly<{ provider: CatalogProvider }>) {
  return <ol className={styles.steps}>
    <li>Open the provider&apos;s official site {provider.websiteUrl ? <a href={provider.websiteUrl} target="_blank" rel="noreferrer">↗</a> : null}</li>
    <li>Register and create your own key {provider.keysUrl ? <a href={provider.keysUrl} target="_blank" rel="noreferrer">↗</a> : null}</li>
    <li>Save it in the encrypted KNOUX vault</li>
    <li>Validate and sync models</li>
  </ol>;
}

function StatsPanel({ provider }: Readonly<{ provider: CatalogProvider }>) {
  const sources = provider.offers.reduce((sum, offer) => sum + offer.evidence.length, 0);
  return <dl className={styles.factList}>
    <dt>Offers</dt><dd>{provider.offers.length}</dd>
    <dt>API included</dt><dd>{aggregateTriState(provider.offers, 'apiIncluded')}</dd>
    <dt>Headquarters</dt><dd>{provider.geo[0]?.label ?? 'Not recorded'}</dd>
    <dt>Sources</dt><dd>{sources}</dd>
  </dl>;
}

function OverviewPanel({ provider }: Readonly<{ provider: CatalogProvider }>) {
  return <>
    <p className={styles.detailNote}>{provider.tagline}</p>
    <ul className={styles.linkList}>
      {provider.websiteUrl ? <li><a href={provider.websiteUrl} target="_blank" rel="noreferrer">Official website ↗</a></li> : null}
      {provider.docsUrl ? <li><a href={provider.docsUrl} target="_blank" rel="noreferrer">Documentation ↗</a></li> : null}
      {provider.keysUrl ? <li><a href={provider.keysUrl} target="_blank" rel="noreferrer">Key management ↗</a></li> : null}
    </ul>
    <div className={styles.quickConnect}>
      <div><span>Quick connect</span><small>Uses the existing KNOUX vault</small></div>
      <Link className={styles.primaryAction} href={`/build/providers?provider=${provider.id}`}>Connect ↗</Link>
    </div>
  </>;
}

function SelectedProvider({ provider, detailTab, setDetailTab }: Readonly<{ provider: CatalogProvider; detailTab: DetailTab; setDetailTab: (value: DetailTab) => void }>) {
  return <>
    <div className={styles.detailHero}>
      <ProviderGlyph id={provider.id} name={provider.name} size={54} />
      <div><h2>{provider.name}</h2><p>{humanise(provider.providerType)}</p></div>
    </div>
    <ChipRow>{provider.offers.map((offer) => <OfferChip key={offer.id} classification={offer.classification} />)}</ChipRow>
    <nav className={styles.detailTabs} aria-label="Provider detail sections">
      {DETAIL_TABS.map(([value, label]) => <button key={value} type="button" aria-current={detailTab === value ? 'true' : undefined} className={detailTab === value ? styles.detailTabActive : styles.detailTab} onClick={() => setDetailTab(value)}>{value === 'models' ? `Offers ${provider.offers.length}` : label}</button>)}
    </nav>
    {detailTab === 'plan' ? <PlanPanel provider={provider} /> : null}
    {detailTab === 'guide' ? <GuidePanel provider={provider} /> : null}
    {detailTab === 'stats' ? <StatsPanel provider={provider} /> : null}
    {detailTab === 'overview' || detailTab === 'models' ? <OverviewPanel provider={provider} /> : null}
  </>;
}

export function ProviderDiscoveryView({ snapshot, providers, query, setQuery, offerClass, setOfferClass, apiOnly, setApiOnly, noCard, setNoCard, selected, onSelect, detailTab, setDetailTab }: Readonly<{
  snapshot: UniverseSnapshot; providers: CatalogProvider[]; query: string; setQuery: (value: string) => void;
  offerClass: FreeOfferClass | 'ALL'; setOfferClass: (value: FreeOfferClass | 'ALL') => void; apiOnly: boolean; setApiOnly: (value: boolean) => void;
  noCard: boolean; setNoCard: (value: boolean) => void; selected: CatalogProvider | null; onSelect: (id: string) => void;
  detailTab: DetailTab; setDetailTab: (value: DetailTab) => void;
}>) {
  return <div className={styles.stack}>
    <header className={styles.viewHeader}>
      <div>
        <Breadcrumb trail={['Free AI Universe', 'Provider Discovery']} />
        <h1 className={styles.viewTitle}>KNOUX <span>Provider Discovery</span></h1>
        <p className={styles.viewSubtitle}>Discover providers with a confirmed free path where one is verified, and see every claim&apos;s review state where it is not.</p>
      </div>
      <div className={styles.statRowCompact}>
        <StatTile label="Providers" value={snapshot.metrics.providers} accent />
        <StatTile label="Confirmed free" value={snapshot.metrics.knownFreeProviders} />
        <StatTile label="Offers" value={snapshot.metrics.offers} />
      </div>
    </header>

    <div className={styles.filterBar}>
      <button type="button" aria-pressed={offerClass === 'ALL'} className={offerClass === 'ALL' ? styles.filterPillActive : styles.filterPill} onClick={() => setOfferClass('ALL')}>All providers <span>{snapshot.providers.length}</span></button>
      {(Object.keys(OFFER_CLASS_META) as FreeOfferClass[]).map((value) => <button key={value} type="button" aria-pressed={offerClass === value} className={offerClass === value ? styles.filterPillActive : styles.filterPill} onClick={() => setOfferClass(value)}>{OFFER_CLASS_META[value].short}</button>)}
      <label className={styles.checkInline}><input type="checkbox" checked={apiOnly} onChange={(event) => setApiOnly(event.target.checked)} /> API available</label>
      <label className={styles.checkInline}><input type="checkbox" checked={noCard} onChange={(event) => setNoCard(event.target.checked)} /> No credit card</label>
      <SearchInput value={query} onChange={setQuery} placeholder="Search providers…" />
    </div>

    <div className={styles.discoveryGrid}>
      <section className={styles.providerCards} aria-label="Provider results">
        {providers.length === 0
          ? <div className={styles.empty}>No provider matches the current filters.</div>
          : providers.map((provider) => <ProviderCard key={provider.id} provider={provider} selected={selected?.id === provider.id} onSelect={onSelect} />)}
      </section>

      <aside className={styles.detailAside} aria-live="polite">
        {selected
          ? <SelectedProvider provider={selected} detailTab={detailTab} setDetailTab={setDetailTab} />
          : <div className={styles.empty}>Select a provider card to open its workspace.</div>}
      </aside>
    </div>
  </div>;
}
