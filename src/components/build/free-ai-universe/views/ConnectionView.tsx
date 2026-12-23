'use client';

import Link from 'next/link';
import styles from '../free-ai-universe.module.css';
import { ProviderGlyph } from '../ProviderGlyph';
import { Breadcrumb, ChipRow, OfferChip, Sparkline, VerificationChip } from './shared';
import { offerVerification, effectiveClassification, OFFER_CLASS_META } from '@/lib/free-ai-universe/classify';
import type { CatalogProvider, UniverseSnapshot } from '@/lib/free-ai-universe/types';

type Persistence = 'AVAILABLE' | 'CONFIG_REQUIRED' | 'AUTH_REQUIRED' | 'BLOCKED';
type Connection = { active: boolean; connection: { health: string } } | undefined;

/**
 * The connection desk for one provider — reference composition, live data.
 *
 * Split as the reference builds it: a provider rail with mono marks, the desk
 * (identity + fact grid), the key path (four steps that stop at the provider's
 * own key page and never ask for a secret), and the three honest usage
 * readouts that always say "not recorded — this desk does not meter".
 */

/** First two letters of the id, uppercased — the reference mono-mark. */
function mark(id: string): string {
  return id.replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || '??';
}

/** Reference tone for a provider, from its weakest honest class. */
function toneOf(provider: CatalogProvider): 'gold' | 'violet' | 'amber' | 'mute' {
  const tones = provider.offers.map((offer) => OFFER_CLASS_META[effectiveClassification(offer)].tone);
  if (tones.includes('amber')) return 'amber';
  if (tones.includes('violet')) return 'violet';
  if (tones.includes('green')) return 'gold';
  return 'mute';
}

function shown<T>(value: T | null | undefined, unit = ''): string {
  if (value == null) return 'Not recorded';
  return `${value}${unit}`;
}

/** The fact grid — one row per recorded fact, honest when absent. */
function Fact({ label, value }: Readonly<{ label: string; value: string }>) {
  return <>
    <dt>{label}</dt>
    <dd>{value}</dd>
  </>;
}

function ProviderRail({ providers, activeId, onSelect }: Readonly<{
  providers: CatalogProvider[]; activeId: string; onSelect: (id: string) => void;
}>) {
  return <nav className={styles.connectRail} aria-label="Connectable providers">
    {providers.map((item) => (
      <button
        key={item.id}
        type="button"
        data-tone={toneOf(item)}
        className={item.id === activeId ? styles.connectRowActive : styles.connectRow}
        aria-pressed={item.id === activeId}
        onClick={() => onSelect(item.id)}
      >
        <span className={styles.monoMark}>{mark(item.id)}</span>
        <span>{item.name}</span>
      </button>
    ))}
  </nav>;
}

function DeskCard({ provider }: Readonly<{ provider: CatalogProvider }>) {
  const offer = provider.offers[0] ?? null;
  return <section className={styles.card} data-tone={toneOf(provider)} aria-labelledby="desk-heading">
    <header className={styles.cardHead}>
      <div>
        <p>{provider.hosting ?? 'Hosting not recorded'}</p>
        <h2 id="desk-heading">{provider.name}</h2>
      </div>
      <ProviderGlyph id={provider.id} name={provider.name} size={44} />
    </header>
    <p className={styles.detailNote}>{provider.tagline}</p>
    {offer ? (
      <ChipRow>
        <OfferChip classification={effectiveClassification(offer)} />
        {offer.evidence.length > 0 ? <VerificationChip status={offerVerification(offer)} /> : null}
        <span className={styles.chip}>{provider.authMethods.join(' · ') || 'Auth not recorded'}</span>
      </ChipRow>
    ) : null}
    <dl className={styles.factList}>
      <Fact label="Auth" value={provider.authMethods.join(', ') || 'Not recorded'} />
      <Fact label="Adapter registered" value={provider.registeredAdapter ? 'Yes' : 'No'} />
      <Fact label="Reset window" value={shown(offer?.quotaResetWindow)} />
      <Fact label="Requests / day" value={shown(offer?.requestsPerDay)} />
      <Fact label="Credits" value={offer?.creditsGranted == null ? 'Not recorded' : `${offer.creditsGranted} ${offer.creditsCurrency ?? ''}`.trim()} />
      <Fact label="Trial days" value={shown(offer?.trialDurationDays)} />
    </dl>
  </section>;
}

function KeyPathCard({ provider }: Readonly<{ provider: CatalogProvider }>) {
  return <section className={styles.card} data-tone="gold" aria-labelledby="key-path">
    <header className={styles.cardHead}><div><p>Secure flow</p><h2 id="key-path">Key path</h2></div></header>
    <ol className={styles.stepsNumbered}>
      <li><span>1</span><div><strong>Read the class</strong><small>Confirm the offer is a tier, trial, credits, self-hosted or paid. Review-required is never verified.</small></div></li>
      <li><span>2</span><div><strong>Open the official page</strong><small>This desk does not proxy the provider.</small></div></li>
      <li><span>3</span><div><strong>Create the key there</strong><small>{provider.keysUrl ? 'The key stays on the provider site.' : 'No key page is recorded for this runtime.'}</small></div></li>
      <li><span>4</span><div><strong>Come back without it</strong><small>There is no secret field here, on purpose. Keys live in the encrypted vault.</small></div></li>
    </ol>
    <div className={styles.pillList}>
      {provider.websiteUrl ? <a className={styles.filterPill} href={provider.websiteUrl} target="_blank" rel="noreferrer">Website ↗</a> : null}
      {provider.docsUrl ? <a className={styles.filterPill} href={provider.docsUrl} target="_blank" rel="noreferrer">Docs ↗</a> : null}
      {provider.keysUrl ? <a className={styles.filterPill} href={provider.keysUrl} target="_blank" rel="noreferrer">Key page ↗</a> : <span className={styles.filterPill}>No key page recorded</span>}
      <Link className={styles.primaryAction} href={`/build/providers?provider=${provider.id}`}>Open secure connect ↗</Link>
    </div>
  </section>;
}

/** The three usage readouts: always honest, never metered here. */
function UsageReadouts() {
  return <div className={styles.readoutRow} role="group" aria-label="Usage">
    {['Requests', 'Tokens', 'Spend'].map((label) => (
      <article key={label} className={styles.readout} data-tone="mute">
        <span>{label}</span>
        <strong>—</strong>
        <em>Not recorded. This desk does not meter.</em>
      </article>
    ))}
  </div>;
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
  const connection = provider ? connectionByProvider.get(provider.id) : undefined;

  return <div className={styles.stack}>
    <Breadcrumb trail={['Free AI Universe', 'Providers', provider?.name ?? 'Connection']} />
    {provider ? <>
      <div className={styles.connectLayout}>
        <ProviderRail providers={connectable} activeId={provider.id} onSelect={onSelect} />
        <div className={styles.stack}>
          <DeskCard provider={provider} />

          <section className={styles.card} data-tone="gold" aria-labelledby="connect-state">
            <header className={styles.cardHead}><div><p>Persistence</p><h2 id="connect-state">Connection state</h2></div></header>
            <div className={styles.osState}>
              <strong>{persistence}</strong>
              <p>{blocker ?? 'Provider OS persistence is available for your workspace.'}</p>
              <p>Current state: {connection?.active ? `active (${connection.connection.health.replace(/_/g, ' ').toLowerCase()})` : 'not connected'}</p>
            </div>
          </section>

          <KeyPathCard provider={provider} />
        </div>
      </div>

      <UsageReadouts />
      <AvailableModels provider={provider} snapshot={snapshot} />

      <div className={styles.connectGrid}>
        <section className={styles.card} aria-labelledby="provider-stats">
          <header className={styles.cardHead}><div><p>Measured</p><h2 id="provider-stats">Provider statistics</h2></div></header>
          <p className={styles.detailNote}>Response measurements are shown only when the canonical runtime recorded them; nothing is invented.</p>
          <Sparkline points={[]} label="Provider latency" />
        </section>
        <ProviderSources provider={provider} />
      </div>
    </> : <div className={styles.empty}>No provider with a registered adapter is available to connect.</div>}
  </div>;
}
