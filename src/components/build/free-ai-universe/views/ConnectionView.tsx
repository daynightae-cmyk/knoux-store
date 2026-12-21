'use client';

import Link from 'next/link';
import styles from '../free-ai-universe.module.css';
import { ProviderGlyph } from '../ProviderGlyph';
import { Breadcrumb, ChipRow, OfferChip, Sparkline, StatTile, VerificationChip } from './shared';
import { hasFreeClaim, offerVerification } from '@/lib/free-ai-universe/classify';
import type { CatalogProvider, FreeOffer, UniverseSnapshot } from '@/lib/free-ai-universe/types';

type Persistence = 'AVAILABLE' | 'CONFIG_REQUIRED' | 'AUTH_REQUIRED' | 'BLOCKED';
type Connection = { active: boolean; connection: { health: string } } | undefined;

/**
 * The connection workspace for one provider.
 *
 * It is split into the six surfaces a visitor actually reads — hero, terms,
 * steps, models, statistics, other providers — rather than one function that
 * knows all of them. The split is not cosmetic: the single function measured
 * over Sonar's cognitive-complexity budget, and each surface is independently
 * renderable from the provider record.
 */

function ConnectHero({ provider, offer }: Readonly<{ provider: CatalogProvider; offer: FreeOffer | null }>) {
  const verification = offer && offer.evidence.length > 0 ? offerVerification(offer) : null;
  const badge = verification === 'VERIFIED'
    ? <span className={styles.verifiedBadge}>Verified</span>
    : <span className={styles.reviewBadge}>{verification === 'CURATED_REVIEW_REQUIRED' ? 'Review required' : verification === 'STALE' ? 'Stale source' : verification === 'UNVERIFIED' ? 'Unverified' : 'No source'}</span>;
  return <section className={styles.connectHero}>
    <ProviderGlyph id={provider.id} name={provider.name} size={72} />
    <div className={styles.connectHeroBody}>
      <h1>{provider.name} {badge}</h1>
      <p>{provider.tagline}</p>
      <ChipRow>
        {provider.geo[0] ? <span className={styles.chip}>{provider.geo[0].countryCode ?? 'Region'} · {provider.geo[0].region}</span> : null}
        {offer ? <OfferChip classification={offer.classification} /> : null}
        <span className={styles.chip}>{provider.registeredAdapter ? 'Registered adapter' : 'Not in the canonical registry'}</span>
      </ChipRow>
    </div>
    <div className={styles.connectHeroStats}>
      <StatTile label="Offers" value={provider.offers.length} />
      <StatTile label="Sources" value={provider.offers.reduce((sum, entry) => sum + entry.evidence.length, 0)} />
    </div>
  </section>;
}

function cardRequirementLabel(cardRequired: boolean | null): string {
  if (cardRequired == null) return 'Unknown';
  return cardRequired ? 'Yes' : 'No';
}

function FreePlanCard({ provider }: Readonly<{ provider: CatalogProvider }>) {
  return <section className={styles.card} aria-labelledby="free-plan">
    <header className={styles.cardHead}><div><p>Terms</p><h2 id="free-plan">Free plan details</h2></div></header>
    {provider.offers.map((entry) => {
      const cardRequirement = cardRequirementLabel(entry.cardRequired);
      return <div key={entry.id} className={styles.offerBlock}>
        <ChipRow><OfferChip classification={entry.classification} />{entry.evidence.length ? <VerificationChip status={offerVerification(entry)} /> : null}</ChipRow>
        <p>{entry.summary}</p>
        <dl className={styles.factList}>
          <dt>Daily limit</dt><dd>{entry.requestsPerDay == null ? 'Not substantiated' : `${entry.requestsPerDay}/day`}</dd>
          <dt>Reset window</dt><dd>{entry.quotaResetWindow ?? 'Unknown'}</dd>
          <dt>Card required</dt><dd>{cardRequirement}</dd>
        </dl>
      </div>;
    })}
  </section>;
}

function ConnectSteps({ provider, persistence, blocker, connection }: Readonly<{
  provider: CatalogProvider; persistence: Persistence; blocker?: string; connection: Connection;
}>) {
  return <section className={styles.card} aria-labelledby="connect-steps">
    <header className={styles.cardHead}><div><p>Secure flow</p><h2 id="connect-steps">Connect your account</h2></div></header>
    <ol className={styles.stepsNumbered}>
      <li><span>1</span><div><strong>Visit the official site</strong><small>Open the provider&apos;s own key page{provider.keysUrl ? <> — <a href={provider.keysUrl} target="_blank" rel="noreferrer">open ↗</a></> : null}</small></div></li>
      <li><span>2</span><div><strong>Create your API key</strong><small>KNOuX never receives your provider password.</small></div></li>
      <li><span>3</span><div><strong>Save to the encrypted vault</strong><small>AES-256-GCM, server-side only.</small></div></li>
      <li><span>4</span><div><strong>Validate and sync</strong><small>A real read-only check, then model discovery.</small></div></li>
    </ol>
    <div className={styles.osState}>
      <strong>{persistence}</strong>
      <p>{blocker ?? 'Provider OS persistence is available for your workspace.'}</p>
      <p>Current state: {connection?.active ? `active (${connection.connection.health.replace(/_/g, ' ').toLowerCase()})` : 'not connected'}</p>
    </div>
    <Link className={styles.primaryAction} href={`/build/providers?provider=${provider.id}`}>Open secure connect ↗</Link>
  </section>;
}

function AvailableModels({ provider, snapshot }: Readonly<{ provider: CatalogProvider; snapshot: UniverseSnapshot }>) {
  const models = snapshot.models.filter((model) => model.providerId === provider.id);
  return <section className={styles.card} aria-labelledby="available-models">
    <header className={styles.cardHead}><div><p>Selection</p><h2 id="available-models">Available models</h2></div><span>{models.length} records</span></header>
    <div className={styles.modelPickGrid}>
      {models.length === 0
        ? <div className={styles.empty}>No model identity is declared for this provider. Models appear after a real discovery sync.</div>
        : models.map((model) => <article key={model.modelId} className={styles.modelPick}>
          <h3>{model.displayName}</h3>
          <p>{model.availability.replace(/_/g, ' ').toLowerCase()}</p>
          <button type="button" className={styles.cardAction} disabled>Select</button>
        </article>)}
    </div>
  </section>;
}

function ProviderSources({ provider }: Readonly<{ provider: CatalogProvider }>) {
  return <section className={styles.card} aria-labelledby="provider-sources">
    <header className={styles.cardHead}><div><p>Provenance</p><h2 id="provider-sources">Sources</h2></div></header>
    <ul className={styles.evidenceList}>
      {provider.offers.flatMap((entry) => entry.evidence).map((record) => <li key={record.id}>
        <a href={record.sourceUrl} target="_blank" rel="noreferrer">{record.claim}</a>
        <small>{record.checkedAt} · {record.confidence} · {record.status.replace(/_/g, ' ').toLowerCase()}</small>
      </li>)}
    </ul>
  </section>;
}

export function ConnectionView({ snapshot, selected, onSelect, connectionByProvider, persistence, blocker }: Readonly<{
  snapshot: UniverseSnapshot; selected: CatalogProvider | null; onSelect: (id: string) => void;
  connectionByProvider: Map<string, Connection>;
  persistence: Persistence; blocker?: string;
}>) {
  const connectable = snapshot.providers.filter((provider) => provider.registeredAdapter);
  const provider = selected ?? connectable[0] ?? null;
  const offer = provider?.offers.find((entry) => hasFreeClaim(entry)) ?? provider?.offers[0] ?? null;
  const connection = provider ? connectionByProvider.get(provider.id) : undefined;

  return <div className={styles.stack}>
    <Breadcrumb trail={['Free AI Universe', 'Providers', provider?.name ?? 'Connection']} />
    {provider ? <>
      <ConnectHero provider={provider} offer={offer} />

      <nav className={styles.detailTabs} aria-label="Connection sections">
        {['Overview', 'Free plan', 'Setup guide', 'Documentation', 'Statistics'].map((label, index) => <span key={label} className={index === 0 ? styles.detailTabActive : styles.detailTab}>{label}</span>)}
      </nav>

      <div className={styles.connectGrid}>
        <section className={styles.card} aria-labelledby="provider-overview">
          <header className={styles.cardHead}><div><p>Provider</p><h2 id="provider-overview">Overview</h2></div></header>
          <p className={styles.detailNote}>{provider.tagline}</p>
          <ul className={styles.bulletList}>
            <li>{provider.offers.some((entry) => entry.apiIncluded === true) ? 'API access included' : 'No API access stated'}</li>
            <li>{provider.offers.some((entry) => entry.cardRequired === false) ? 'No credit card required' : 'Card requirement not substantiated'}</li>
            <li>{provider.authMethods.join(' · ').toLowerCase()}</li>
          </ul>
          <Link className={styles.primaryAction} href={`/build/providers?provider=${provider.id}`}>Connect this provider ↗</Link>
        </section>

        <FreePlanCard provider={provider} />
        <ConnectSteps provider={provider} persistence={persistence} blocker={blocker} connection={connection} />
      </div>

      <AvailableModels provider={provider} snapshot={snapshot} />

      <div className={styles.connectGrid}>
        <section className={styles.card} aria-labelledby="provider-stats">
          <header className={styles.cardHead}><div><p>Measured</p><h2 id="provider-stats">Provider statistics</h2></div></header>
          <p className={styles.detailNote}>Response measurements are shown only when the canonical runtime recorded them; nothing is invented.</p>
          <Sparkline points={[]} label="Provider latency" />
        </section>
        <ProviderSources provider={provider} />
      </div>

      <section className={styles.card} aria-labelledby="other-providers">
        <header className={styles.cardHead}><div><p>Catalogue</p><h2 id="other-providers">More connectable providers</h2></div></header>
        <div className={styles.pillList}>{connectable.map((item) => <button key={item.id} type="button" aria-pressed={item.id === provider.id} className={item.id === provider.id ? styles.filterPillActive : styles.filterPill} onClick={() => onSelect(item.id)}>{item.name}</button>)}</div>
      </section>
    </> : <div className={styles.empty}>No provider with a registered adapter is available to connect.</div>}
  </div>;
}
