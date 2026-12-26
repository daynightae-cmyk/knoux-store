'use client';

import styles from '../free-ai-universe.module.css';
import { ProviderGlyph } from '../ProviderGlyph';
import { Breadcrumb, OfferChip, OrbitMark, SearchInput, StatTile } from './shared';
import type { FreeOfferClass } from '@/lib/free-ai-universe/types';

type ModelEntry = {
  providerId: string;
  modelId: string;
  displayName: string;
  contextWindow: number | null;
  lifecycle: string;
  catalog?: { free: boolean | null };
  rowSource: string;
  rowError: string | null;
};

type ModelFilter = 'all' | 'free' | 'unknown';

function lifecycleLabel(lifecycle: string): string {
  if (lifecycle === 'active') return 'Active';
  if (lifecycle === 'preview') return 'Preview';
  return 'Lifecycle unknown';
}

function freeFlagLabel(free: boolean | null | undefined): string {
  if (free == null) return 'Unknown';
  return free ? 'Free' : 'Paid';
}

export function ModelExplorerView({ models, total, freeByProvider, query, setQuery, modelFilter, setModelFilter, capability, setCapability, selectedModel, onSelectModel }: Readonly<{
  models: ModelEntry[]; total: number; freeByProvider: Map<string, FreeOfferClass>; query: string; setQuery: (value: string) => void;
  modelFilter: ModelFilter; setModelFilter: (value: ModelFilter) => void;
  capability: string; setCapability: (value: string) => void; selectedModel: string | null; onSelectModel: (value: string) => void;
}>) {
  const freeCount = [...freeByProvider.values()].length;
  return <div className={styles.stack}>
    <header className={styles.viewHeader}>
      <div>
        <Breadcrumb trail={['Free AI Universe', 'AI Models']} />
        <h1 className={styles.viewTitle}>KNOUX <span>AI Model Explorer</span></h1>
        <p className={styles.viewSubtitle}>Cross-provider models from the canonical KNOUX registry, joined with each model&apos;s own free flag and the provider&apos;s confirmed free plan.</p>
      </div>
      <div className={styles.statRowCompact}>
        <StatTile label="Canonical models" value={total} accent />
        <StatTile label="Providers with free plans" value={freeCount} />
        <StatTile label="Shown" value={models.length} />
      </div>
    </header>

    <div className={styles.filterBar}>
      <button type="button" aria-pressed={capability === 'all'} className={capability === 'all' ? styles.filterPillActive : styles.filterPill} onClick={() => setCapability('all')}>All models</button>
      {['text', 'vision', 'tools', 'reasoning'].map((value) => <button key={value} type="button" aria-pressed={capability === value} className={capability === value ? styles.filterPillActive : styles.filterPill} onClick={() => setCapability(value)}>{value}</button>)}
      <SearchInput value={query} onChange={setQuery} placeholder="Search models…" />
      {/* A fieldset is the native grouping element. `role="group"` on a div is
          the ARIA version of the same thing and is the one screen readers have
          to be told about; the fieldset needs no announcement to exist. */}
      <fieldset className={styles.segmented} aria-label="Eligibility filter">
        {([['all', 'All'], ['free', 'Known free'], ['unknown', 'Unknown']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={modelFilter === value} className={modelFilter === value ? styles.segmentActive : styles.segment} onClick={() => setModelFilter(value)}>{label}</button>)}
      </fieldset>
    </div>

    <div className={styles.modelsGrid}>
      <aside className={styles.card} aria-labelledby="model-filters">
        <header className={styles.cardHead}><div><p>Availability</p><h2 id="model-filters">Filters</h2></div></header>
        <p className={styles.sectionLabel}>Eligibility</p>
        <div className={styles.toggleList}>
          <label className={styles.checkRow}><input type="radio" name="eligibility" checked={modelFilter === 'all'} onChange={() => setModelFilter('all')} />All models</label>
          <label className={styles.checkRow}><input type="radio" name="eligibility" checked={modelFilter === 'free'} onChange={() => setModelFilter('free')} />Known free plan</label>
          <label className={styles.checkRow}><input type="radio" name="eligibility" checked={modelFilter === 'unknown'} onChange={() => setModelFilter('unknown')} />Unknown eligibility</label>
        </div>
        <p className={styles.sectionLabel}>Source</p>
        <ul className={styles.miniLegend}>{['LIVE', 'CACHED_LIVE', 'STATIC'].map((value) => <li key={value}><span className={styles.dotOff} aria-hidden="true" />{value}</li>)}</ul>
        <p className={styles.detailNote}>A model is shown as available only when the canonical runtime or a connected adapter supports it. Static catalog entries never claim live generation.</p>
      </aside>

      <section className={styles.modelList} aria-label="Model results">
        {models.length === 0 ? <div className={styles.empty}>No canonical model is available in this environment. Models come from the existing KNOUX model registry; sign in with Build access to populate discovery.</div> : models.slice(0, 80).map((model) => {
          const freeClass = freeByProvider.get(model.providerId);
          const key = `${model.providerId}:${model.modelId}`;
          const selected = key === selectedModel;
          return <article key={key} className={selected ? styles.modelCardSelected : styles.modelCard}>
            <div className={styles.modelCardHead}><ProviderGlyph id={model.providerId} name={model.providerId} size={36} /><div className={styles.cardIdentity}><h3 title={model.displayName}>{model.displayName}</h3><p title={`${model.providerId} · ${model.modelId}`}>{model.providerId} · {model.modelId}</p></div></div>
            <div className={styles.chipRow}>
              {/* The pills state this MODEL's registry flag, its lifecycle and
                  its context. The provider's plan is a separate chip; it is
                  not evidence that every model on the provider is free. */}
              <span className={styles.factPill} title={`Lifecycle ${lifecycleLabel(model.lifecycle)} · discovery ${model.rowSource}`}>{lifecycleLabel(model.lifecycle)}</span>
              <span className={styles.factPill} data-tone={model.catalog?.free ? 'ok' : model.catalog?.free === false ? 'dim' : 'warn'} title="This model's registry free flag">{freeFlagLabel(model.catalog?.free)}</span>
              <span className={styles.factPill} title="Context window">{model.contextWindow == null ? 'CTX ?' : `CTX ${model.contextWindow.toLocaleString()}`}</span>
              {freeClass ? <span title="The provider's confirmed free plan"><OfferChip classification={freeClass} /></span> : null}
            </div>
            {model.rowError ? <p className={styles.detailNote}>{model.rowError}</p> : null}
            {/* The card used to be a clickable <article>, which is a div with a
                mouse handler: invisible to the keyboard and announced as nothing.
                Selecting a model is now a real button with its state exposed. */}
            <div className={styles.modelCardFoot}>
              <button type="button" className={styles.cardAction} aria-pressed={selected} onClick={() => onSelectModel(key)}>{selected ? 'Selected' : 'Select'}</button>
              <button type="button" className={styles.cardAction} disabled title="Runtime testing requires a connected provider">Run now</button>
              <span className={styles.detailNote}>Connect to run</span>
            </div>
          </article>;
        })}
      </section>

      <aside className={styles.chatPanel} aria-label="Runtime preview">
        <div className={styles.chatTabs} role="tablist" aria-label="Runtime surfaces">
          {['Chat', 'Playground', 'Code', 'Studio'].map((label, index) => <button key={label} type="button" role="tab" aria-selected={index === 0} tabIndex={index === 0 ? 0 : -1}>{label}</button>)}
        </div>
        <div className={styles.chatBody}>
          <OrbitMark size={48} />
          <h2>KNOUX Runtime</h2>
          <p>The managed runtime identity is not verified in this deployment. Run-now stays disabled until a real connected provider supplies a measured model.</p>
          <ul className={styles.chatHints}><li>Select a model</li><li>Connect a provider</li><li>Send a prompt</li></ul>
        </div>
        <form className={styles.chatComposer} onSubmit={(event) => event.preventDefault()}>
          <input disabled placeholder="Connect a provider to chat…" aria-label="Message" />
          <button type="submit" disabled>Send</button>
        </form>
      </aside>
    </div>
  </div>;
}
