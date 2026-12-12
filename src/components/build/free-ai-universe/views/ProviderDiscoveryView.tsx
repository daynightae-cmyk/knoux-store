'use client';

import Link from 'next/link';
import styles from '../free-ai-universe.module.css';
import { Breadcrumb, ChipRow, OfferChip, OrbitMark, SearchInput, StatTile, VerificationChip } from './shared';
import { OFFER_CLASS_META } from '@/lib/free-ai-universe/classify';
import type { CatalogProvider, FreeOfferClass, UniverseSnapshot } from '@/lib/free-ai-universe/types';

export function ProviderDiscoveryView({ snapshot, providers, query, setQuery, offerClass, setOfferClass, apiOnly, setApiOnly, noCard, setNoCard, selected, onSelect, detailTab, setDetailTab }: {
  snapshot: UniverseSnapshot; providers: CatalogProvider[]; query: string; setQuery: (value: string) => void;
  offerClass: FreeOfferClass | 'ALL'; setOfferClass: (value: FreeOfferClass | 'ALL') => void; apiOnly: boolean; setApiOnly: (value: boolean) => void;
  noCard: boolean; setNoCard: (value: boolean) => void; selected: CatalogProvider | null; onSelect: (id: string) => void;
  detailTab: 'overview' | 'models' | 'plan' | 'guide' | 'stats'; setDetailTab: (value: 'overview' | 'models' | 'plan' | 'guide' | 'stats') => void;
}) {
  const freeProviders = snapshot.metrics.knownFreeProviders;
  return <div className={styles.stack}>
    <header className={styles.viewHeader}>
      <div>
        <Breadcrumb trail={['Free AI Universe', 'Provider Discovery']} />
        <h1 className={styles.viewTitle}>KNOUX <span>Provider Discovery</span></h1>
        <p className={styles.viewSubtitle}>Discover every provider with an evidenced free path, official onboarding and a real connection workflow.</p>
      </div>
      <div className={styles.statRowCompact}>
        <StatTile label="Providers" value={snapshot.metrics.providers} accent />
        <StatTile label="Evidenced free" value={freeProviders} />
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
        {providers.length === 0 ? <div className={styles.empty}>No provider matches the current filters.</div> : providers.map((provider) => {
          const primary = provider.offers.find((offer) => offer.classification !== 'PAID_ONLY' && offer.classification !== 'UNKNOWN') ?? provider.offers[0];
          return <article key={provider.id} className={selected?.id === provider.id ? styles.providerCardSelected : styles.providerCard}>
            <div className={styles.providerCardTop}><OrbitMark size={40} /><div><h3>{provider.name}</h3><p>{provider.providerType.replace(/_/g, ' ').toLowerCase()} · {provider.hosting.toLowerCase()}</p></div></div>
            <p className={styles.cardTagline}>{provider.tagline}</p>
            {primary ? <OfferChip classification={primary.classification} /> : null}
            <ul className={styles.miniFacts}>
              <li>{provider.offers.length} offer{provider.offers.length === 1 ? '' : 's'}</li>
              <li>{provider.offers.some((offer) => offer.apiIncluded === true) ? 'API available' : 'No API'}</li>
              <li>{provider.registeredAdapter ? 'Registered adapter' : 'Catalog only'}</li>
            </ul>
            <div className={styles.providerCardFoot}>{primary?.evidence[0] ? <VerificationChip status={primary.evidence[0].status} /> : null}<button type="button" className={styles.cardAction} onClick={() => onSelect(provider.id)}>{selected?.id === provider.id ? 'Selected' : 'Details'} →</button></div>
          </article>;
        })}
      </section>

      <aside className={styles.detailAside} aria-live="polite">
        {selected ? <>
          <div className={styles.detailHero}><OrbitMark size={54} /><div><h2>{selected.name}</h2><p>{selected.providerType.replace(/_/g, ' ').toLowerCase()}</p></div></div>
          <ChipRow>{selected.offers.map((offer) => <OfferChip key={offer.id} classification={offer.classification} />)}</ChipRow>
          <nav className={styles.detailTabs} aria-label="Provider detail sections">
            {([['overview', 'Overview'], ['models', `Offers ${selected.offers.length}`], ['plan', 'Free plan'], ['guide', 'Setup guide'], ['stats', 'Statistics']] as const).map(([value, label]) => <button key={value} type="button" aria-current={detailTab === value ? 'true' : undefined} className={detailTab === value ? styles.detailTabActive : styles.detailTab} onClick={() => setDetailTab(value)}>{label}</button>)}
          </nav>
          {detailTab === 'plan' ? selected.offers.map((offer) => <div key={offer.id} className={styles.offerBlock}>
            <ChipRow><OfferChip classification={offer.classification} />{offer.evidence[0] ? <VerificationChip status={offer.evidence[0].status} /> : null}</ChipRow>
            <p>{offer.summary}</p>
            <dl className={styles.factList}>
              <dt>Access scope</dt><dd>{offer.accessScope.replace(/_/g, ' ').toLowerCase()}</dd>
              <dt>API included</dt><dd>{offer.apiIncluded == null ? 'Unknown' : offer.apiIncluded ? 'Yes' : 'No'}</dd>
              <dt>Card required</dt><dd>{offer.cardRequired == null ? 'Unknown' : offer.cardRequired ? 'Yes' : 'No'}</dd>
              <dt>Daily limit</dt><dd>{offer.requestsPerDay == null ? 'Not substantiated' : `${offer.requestsPerDay}/day`}</dd>
            </dl>
            <ul className={styles.evidenceList}>{offer.evidence.map((record) => <li key={record.id}><a href={record.sourceUrl} target="_blank" rel="noreferrer">{record.sourceType.replace(/_/g, ' ').toLowerCase()}</a><small>{record.checkedAt} · {record.confidence} confidence</small></li>)}</ul>
          </div>) : null}
          {detailTab === 'guide' ? <ol className={styles.steps}>
            <li>Open the provider&apos;s official site {selected.websiteUrl ? <a href={selected.websiteUrl} target="_blank" rel="noreferrer">↗</a> : null}</li>
            <li>Register and create your own key {selected.keysUrl ? <a href={selected.keysUrl} target="_blank" rel="noreferrer">↗</a> : null}</li>
            <li>Save it in the encrypted KNOUX vault</li>
            <li>Validate and sync models</li>
          </ol> : null}
          {detailTab === 'stats' ? <dl className={styles.factList}>
            <dt>Offers</dt><dd>{selected.offers.length}</dd>
            <dt>API included</dt><dd>{selected.offers.some((offer) => offer.apiIncluded === true) ? 'Yes' : 'No'}</dd>
            <dt>Headquarters</dt><dd>{selected.geo[0]?.label ?? 'Not recorded'}</dd>
            <dt>Sources</dt><dd>{selected.offers.reduce((sum, offer) => sum + offer.evidence.length, 0)}</dd>
          </dl> : null}
          {detailTab === 'overview' || detailTab === 'models' ? <>
            <p className={styles.detailNote}>{selected.tagline}</p>
            <ul className={styles.linkList}>
              {selected.websiteUrl ? <li><a href={selected.websiteUrl} target="_blank" rel="noreferrer">Official website ↗</a></li> : null}
              {selected.docsUrl ? <li><a href={selected.docsUrl} target="_blank" rel="noreferrer">Documentation ↗</a></li> : null}
              {selected.keysUrl ? <li><a href={selected.keysUrl} target="_blank" rel="noreferrer">Key management ↗</a></li> : null}
            </ul>
            <div className={styles.quickConnect}><div><span>Quick connect</span><small>Uses the existing KNOUX vault</small></div><Link className={styles.primaryAction} href={`/build/providers?provider=${selected.id}`}>Connect ↗</Link></div>
          </> : null}
        </> : <div className={styles.empty}>Select a provider card to open its workspace.</div>}
      </aside>
    </div>
  </div>;
}
