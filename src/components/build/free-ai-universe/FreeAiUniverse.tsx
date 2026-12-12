'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import styles from './free-ai-universe.module.css';
import type { MapMarker } from './UniverseWorldMap';
import { OverviewView } from './views/OverviewView';
import { ProviderDiscoveryView } from './views/ProviderDiscoveryView';
import { ModelExplorerView } from './views/ModelExplorerView';
import { ConnectionView } from './views/ConnectionView';
import { AgentsView, type AgentsSnapshot } from './views/AgentsView';
import type { FreeOfferClass, UniverseSnapshot, VerificationState } from '@/lib/free-ai-universe/types';

type ModelRow = { providerId: string; models: Array<{ providerId: string; modelId: string; displayName: string; contextWindow: number | null; lifecycle: string; catalog?: { free: boolean | null } }>; source: string; error: string | null };
type Tab = 'overview' | 'providers' | 'models' | 'connect' | 'agents';

const TABS: Array<{ id: Tab; label: string; code: string }> = [
  { id: 'overview', label: 'Overview', code: '01' },
  { id: 'providers', label: 'Provider discovery', code: '02' },
  { id: 'models', label: 'Model explorer', code: '03' },
  { id: 'connect', label: 'Connection', code: '04' },
  { id: 'agents', label: 'Coding agents', code: '05' },
];

export function FreeAiUniverse() {
  const [snapshot, setSnapshot] = useState<UniverseSnapshot | null>(null);
  const [models, setModels] = useState<ModelRow[]>([]);
  const [providerOs, setProviderOs] = useState<AgentsSnapshot>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState<Tab>('overview');
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [classes, setClasses] = useState<Set<FreeOfferClass>>(new Set());
  const [offerClass, setOfferClass] = useState<FreeOfferClass | 'ALL'>('ALL');
  const [apiOnly, setApiOnly] = useState(false);
  const [noCard, setNoCard] = useState(false);
  const [detailTab, setDetailTab] = useState<'overview' | 'models' | 'plan' | 'guide' | 'stats'>('overview');
  const [modelFilter, setModelFilter] = useState<'all' | 'free' | 'unknown'>('all');
  const [capability, setCapability] = useState('all');
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncNote, setSyncNote] = useState<string | null>(null);

  const retry = useCallback(() => { setLoading(true); setReloadKey((value) => value + 1); }, []);

  useEffect(() => {
    let cancelled = false;
    async function readCatalogue() {
      try {
        const response = await fetch('/api/build/free-ai-universe', { cache: 'no-store' });
        const body = await response.json();
        if (cancelled) return;
        if (!response.ok) throw new Error(body.message ?? 'Universe catalogue unavailable');
        setSnapshot(body as UniverseSnapshot);
        setError(null);
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : 'Universe catalogue could not be loaded');
      } finally {
        if (!cancelled) setLoading(false);
      }
      const [modelsResult, osResult] = await Promise.allSettled([
        fetch('/api/build/ai/models', { cache: 'no-store' }).then((response) => response.json()),
        fetch('/api/build/provider-os', { cache: 'no-store' }).then((response) => response.json()),
      ]);
      if (cancelled) return;
      if (modelsResult.status === 'fulfilled' && Array.isArray(modelsResult.value?.providers)) setModels(modelsResult.value.providers as ModelRow[]);
      if (osResult.status === 'fulfilled' && osResult.value) setProviderOs(osResult.value as AgentsSnapshot);
    }
    void readCatalogue();
    return () => { cancelled = true; };
  }, [reloadKey]);

  async function syncCatalogue() {
    setSyncing(true); setSyncNote(null);
    try {
      const response = await fetch('/api/build/free-ai-universe/refresh', { method: 'POST', cache: 'no-store' });
      const body = await response.json();
      setSyncNote(response.ok ? `Synced ${body.counts?.offers ?? 0} offers · ${body.counts?.evidence ?? 0} evidence records.` : (body.message ?? 'Sync refused'));
    } catch (cause) {
      setSyncNote(cause instanceof Error ? cause.message : 'Sync failed');
    } finally { setSyncing(false); }
  }

  const connections = useMemo(() => {
    const map = new Map<string, { active: boolean; connection: { health: string } } | undefined>();
    for (const profile of providerOs?.profiles ?? []) map.set(profile.providerId, profile);
    return map;
  }, [providerOs]);

  const markers = useMemo<MapMarker[]>(() => {
    if (!snapshot) return [];
    return snapshot.providers.flatMap((provider) => provider.geo
      .filter((fact) => fact.type === 'HEADQUARTERS' && fact.latitude != null && fact.longitude != null)
      .map((fact) => ({
        providerId: provider.id, providerName: provider.name, label: fact.label, type: fact.type,
        latitude: fact.latitude as number, longitude: fact.longitude as number, region: fact.region,
        freeOffers: provider.offers.filter((offer) => offer.classification !== 'PAID_ONLY' && offer.classification !== 'UNKNOWN').length,
        verification: fact.verification,
      })));
  }, [snapshot]);

  const selected = snapshot?.providers.find((provider) => provider.id === selectedProvider) ?? null;

  const recentEvidence = useMemo(() => {
    if (!snapshot) return [];
    const rows: Array<{ providerName: string; claim: string; checkedAt: string; status: VerificationState; sourceUrl: string }> = [];
    for (const provider of snapshot.providers) for (const offer of provider.offers) for (const record of offer.evidence) rows.push({ providerName: provider.name, claim: record.claim, checkedAt: record.checkedAt, status: record.status, sourceUrl: record.sourceUrl });
    return rows.sort((a, b) => b.checkedAt.localeCompare(a.checkedAt)).slice(0, 6);
  }, [snapshot]);

  const latestCheck = useMemo(() => {
    if (!snapshot) return null;
    const dates = snapshot.providers.flatMap((provider) => provider.offers.flatMap((offer) => offer.evidence.map((record) => record.checkedAt)));
    return dates.length > 0 ? dates.sort().at(-1) ?? null : null;
  }, [snapshot]);

  const canonicalModels = useMemo(() => models.flatMap((row) => row.models.map((model) => ({ ...model, providerId: row.providerId, rowSource: row.source, rowError: row.error }))), [models]);

  const freeByProvider = useMemo(() => {
    const map = new Map<string, FreeOfferClass>();
    for (const provider of snapshot?.providers ?? []) {
      const positive = provider.offers.find((offer) => offer.classification !== 'PAID_ONLY' && offer.classification !== 'UNKNOWN');
      if (positive) map.set(provider.id, positive.classification);
    }
    return map;
  }, [snapshot]);

  const filteredModels = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return canonicalModels.filter((model) => {
      if (tab === 'models' && needle && !`${model.displayName} ${model.modelId} ${model.providerId}`.toLowerCase().includes(needle)) return false;
      const freeClass = freeByProvider.get(model.providerId);
      if (modelFilter === 'free' && (!freeClass || !model.catalog?.free)) return false;
      if (modelFilter === 'unknown' && model.catalog?.free !== null) return false;
      return true;
    });
  }, [canonicalModels, freeByProvider, modelFilter, query, tab]);

  const discoveryProviders = useMemo(() => {
    if (!snapshot) return [];
    const needle = query.trim().toLowerCase();
    return snapshot.providers.filter((provider) => {
      if (needle && !`${provider.name} ${provider.tagline} ${provider.id}`.toLowerCase().includes(needle)) return false;
      if (offerClass !== 'ALL' && !provider.offers.some((offer) => offer.classification === offerClass)) return false;
      if (apiOnly && !provider.offers.some((offer) => offer.apiIncluded === true)) return false;
      if (noCard && !provider.offers.some((offer) => offer.cardRequired === false)) return false;
      return true;
    });
  }, [snapshot, query, offerClass, apiOnly, noCard]);

  const toggleClass = useCallback((value: FreeOfferClass) => {
    setClasses((current) => { const next = new Set(current); if (next.has(value)) next.delete(value); else next.add(value); return next; });
  }, []);
  const resetFilters = useCallback(() => { setClasses(new Set()); setQuery(''); }, []);
  const selectProvider = useCallback((id: string) => setSelectedProvider(id), []);

  const brandContext = snapshot ? `${snapshot.metrics.providers} providers · ${snapshot.metrics.knownFreeProviders} with evidenced free access` : 'Loading catalogue';

  return <section className={styles.universe} aria-labelledby="free-ai-heading">
    <header className={styles.topBar}>
      <div className={styles.topBarLeft}><span className={styles.brandMark} aria-hidden="true" />KNOUX <b>FREE AI UNIVERSE</b></div>
      <div className={styles.topBarStatus}><span>{brandContext}</span><button type="button" className={styles.syncButton} onClick={syncCatalogue} disabled={syncing}>{syncing ? 'Syncing…' : 'Sync evidence'}</button></div>
    </header>
    {syncNote ? <p className={styles.syncNote} role="status">{syncNote}</p> : null}
    <h2 id="free-ai-heading" className={styles.visuallyHiddenHeading}>Free AI Universe</h2>

    <nav className={styles.tabs} aria-label="Free AI Universe sections">
      {TABS.map((item) => <button key={item.id} type="button" aria-current={tab === item.id ? 'page' : undefined} className={tab === item.id ? styles.tabActive : styles.tab} onClick={() => setTab(item.id)}><span>{item.code}</span>{item.label}</button>)}
    </nav>

    {loading ? <div className={styles.state} role="status">Loading the source-backed catalogue…</div> : null}
    {error ? <div className={styles.stateError} role="alert"><strong>Catalogue unavailable</strong><p>{error}</p><button type="button" onClick={retry}>Retry</button></div> : null}

    {snapshot && !loading && !error ? <>
      {tab === 'overview' ? <OverviewView snapshot={snapshot} markers={markers} selected={selected} onSelect={selectProvider} recentEvidence={recentEvidence} filters={{ query, setQuery, classes, toggleClass, resetFilters }} latestCheck={latestCheck} /> : null}
      {tab === 'providers' ? <ProviderDiscoveryView snapshot={snapshot} providers={discoveryProviders} query={query} setQuery={setQuery} offerClass={offerClass} setOfferClass={setOfferClass} apiOnly={apiOnly} setApiOnly={setApiOnly} noCard={noCard} setNoCard={setNoCard} selected={selected} onSelect={selectProvider} detailTab={detailTab} setDetailTab={setDetailTab} /> : null}
      {tab === 'models' ? <ModelExplorerView models={filteredModels} total={canonicalModels.length} freeByProvider={freeByProvider} query={query} setQuery={setQuery} modelFilter={modelFilter} setModelFilter={setModelFilter} capability={capability} setCapability={setCapability} selectedModel={selectedModel} onSelectModel={setSelectedModel} /> : null}
      {tab === 'connect' ? <ConnectionView snapshot={snapshot} selected={selected} onSelect={selectProvider} connectionByProvider={connections} persistence={providerOs?.persistence ?? 'BLOCKED'} blocker={providerOs?.blocker} /> : null}
      {tab === 'agents' ? <AgentsView providerOs={providerOs} /> : null}
    </> : null}
  </section>;
}
