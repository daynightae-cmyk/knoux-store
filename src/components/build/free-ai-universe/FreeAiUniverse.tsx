'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { EdgeSmoke } from '@/components/build/r3/EdgeSmoke';
import { UniverseCinema } from './UniverseCinema';
import styles from './free-ai-universe.module.css';
import { OverviewView } from './views/OverviewView';
import { ProviderDiscoveryView } from './views/ProviderDiscoveryView';
import { ModelExplorerView } from './views/ModelExplorerView';
import { ConnectionView } from './views/ConnectionView';
import { AgentsView } from './views/AgentsView';
import { CreateView } from './views/CreateView';
import {
  canonicalModelsOf,
  filterModels,
  freeByProviderOf,
  latestCheckOf,
  markersOf,
  recentEvidenceOf,
} from './derive';
import { useOwnerState, useUniverseCatalogue, type TrialActivationRow } from './useUniverseData';
import { filterProviders } from '@/lib/free-ai-universe/service';
import type { FreeOfferClass } from '@/lib/free-ai-universe/types';

type Tab = 'overview' | 'providers' | 'models' | 'connect' | 'agents' | 'create';

const TABS: ReadonlyArray<Readonly<{ id: Tab; label: string; code: string }>> = [
  { id: 'overview', label: 'Overview', code: '01' },
  { id: 'providers', label: 'Provider discovery', code: '02' },
  { id: 'models', label: 'Model explorer', code: '03' },
  { id: 'connect', label: 'Connection', code: '04' },
  { id: 'agents', label: 'Coding agents', code: '05' },
  { id: 'create', label: 'Create', code: '06' },
];

function UniverseHeader({ brandContext, unread, notificationsOpen, onToggleNotifications, syncing, onSync }: Readonly<{
  brandContext: string;
  unread: number;
  notificationsOpen: boolean;
  onToggleNotifications: () => void;
  syncing: boolean;
  onSync: () => void;
}>) {
  return <header className={styles.topBar}>
    <div className={styles.topBarLeft}><span className={styles.brandMark} aria-hidden="true" />KNOUX <b>FREE AI UNIVERSE</b></div>
    <div className={styles.topBarStatus}>
      <span dir="ltr">{brandContext}</span>
      <button type="button" className={styles.syncButton} aria-expanded={notificationsOpen} aria-controls="universe-notifications" onClick={onToggleNotifications}>
        Notifications{unread > 0 ? <span aria-label={`${unread} unread`}> {unread}</span> : null}
      </button>
      <button type="button" className={styles.syncButton} onClick={onSync} disabled={syncing}>{syncing ? 'Syncing…' : 'Sync evidence'}</button>
    </div>
  </header>;
}

export function FreeAiUniverse() {
  const stageRef = useRef<HTMLElement>(null);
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
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const { snapshot, models, providerOs, loading, error } = useUniverseCatalogue(reloadKey);
  const { trialActivations, setTrialActivations, notifications, ownerStatus, markRead } = useOwnerState(reloadKey);

  const retry = useCallback(() => setReloadKey((value) => value + 1), []);

  const refreshCatalogue = useCallback(async () => {
    setSyncing(true);
    setSyncNote(null);
    try {
      const response = await fetch('/api/build/free-ai-universe/refresh', { method: 'POST', cache: 'no-store' });
      const body = await response.json();
      setSyncNote(response.ok
        ? `Synced ${body.counts?.offers ?? 0} offers · ${body.counts?.evidence ?? 0} evidence records.`
        : (body.message ?? 'Sync refused'));
    } catch (cause) {
      setSyncNote(cause instanceof Error ? cause.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  }, []);

  const activateTrial = useCallback(async (offerId: string) => {
    setSyncNote(null);
    try {
      const response = await fetch('/api/build/free-ai-universe/trials', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ offerId }),
      });
      const body = await response.json();
      if (!response.ok) {
        setSyncNote(body.message ?? 'Trial activation refused');
        return;
      }
      const activation = body.activation as TrialActivationRow;
      setTrialActivations((current) => [...current.filter((row) => row.offerId !== activation.offerId), activation]);
      setSyncNote('Trial activation recorded for this account.');
    } catch (cause) {
      setSyncNote(cause instanceof Error ? cause.message : 'Trial activation failed');
    }
  }, [setTrialActivations]);

  const unread = notifications.filter((row) => row.readAt === null).length;

  const toggleNotifications = useCallback(() => {
    const opening = !notificationsOpen;
    setNotificationsOpen(opening);
    if (!opening || unread === 0) return;
    // A failed read receipt is not worth a banner; the badge simply stays.
    void markRead();
  }, [notificationsOpen, unread, markRead]);

  const connections = useMemo(() => {
    const map = new Map<string, { active: boolean; connection: { health: string } } | undefined>();
    for (const profile of providerOs?.profiles ?? []) map.set(profile.providerId, profile);
    return map;
  }, [providerOs]);

  const markers = useMemo(() => markersOf(snapshot), [snapshot]);
  const recentEvidence = useMemo(() => recentEvidenceOf(snapshot), [snapshot]);
  const latestCheck = useMemo(() => latestCheckOf(snapshot), [snapshot]);
  const canonicalModels = useMemo(() => canonicalModelsOf(models), [models]);
  const freeByProvider = useMemo(() => freeByProviderOf(snapshot), [snapshot]);
  const filteredModels = useMemo(
    () => filterModels(canonicalModels, { query, modelFilter, freeByProvider, searchable: tab === 'models' }),
    [canonicalModels, query, modelFilter, freeByProvider, tab],
  );
  const discoveryProviders = useMemo(
    () => (snapshot ? filterProviders(snapshot, { query, offerClass, apiIncluded: apiOnly, noCard }) : []),
    [snapshot, query, offerClass, apiOnly, noCard],
  );

  const selected = snapshot?.providers.find((provider) => provider.id === selectedProvider) ?? null;
  const toggleClass = useCallback((value: FreeOfferClass) => {
    setClasses((current) => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }, []);
  const resetFilters = useCallback(() => {
    setClasses(new Set());
    setQuery('');
  }, []);
  const selectProvider = useCallback((id: string) => setSelectedProvider(id), []);

  const brandContext = snapshot
    ? `${snapshot.metrics.providers} providers · ${snapshot.metrics.knownFreeProviders} with confirmed free access`
    : 'Loading catalogue';

  // One element per tab, built only when the catalogue is renderable. React
  // mounts just the selected entry, so no hidden view runs its own effects.
  const views = snapshot && !loading && !error ? {
    overview: <OverviewView snapshot={snapshot} markers={markers} selected={selected} onSelect={selectProvider} recentEvidence={recentEvidence} filters={{ query, setQuery, classes, toggleClass, resetFilters }} latestCheck={latestCheck} onOpenProviders={() => setTab('providers')} />,
    providers: <ProviderDiscoveryView snapshot={snapshot} providers={discoveryProviders} query={query} setQuery={setQuery} offerClass={offerClass} setOfferClass={setOfferClass} apiOnly={apiOnly} setApiOnly={setApiOnly} noCard={noCard} setNoCard={setNoCard} selected={selected} onSelect={selectProvider} detailTab={detailTab} setDetailTab={setDetailTab} />,
    models: <ModelExplorerView models={filteredModels} total={canonicalModels.length} freeByProvider={freeByProvider} query={query} setQuery={setQuery} modelFilter={modelFilter} setModelFilter={setModelFilter} capability={capability} setCapability={setCapability} selectedModel={selectedModel} onSelectModel={setSelectedModel} />,
    connect: <ConnectionView snapshot={snapshot} selected={selected} onSelect={selectProvider} connectionByProvider={connections} persistence={providerOs?.persistence ?? 'BLOCKED'} blocker={providerOs?.blocker} />,
    agents: <AgentsView providerOs={providerOs} onOpenConnection={() => setTab('connect')} />,
    create: <CreateView snapshot={snapshot} trialActivations={trialActivations} onActivateTrial={activateTrial} persistence={providerOs?.persistence ?? 'BLOCKED'} blocker={providerOs?.blocker} />,
  } satisfies Record<Tab, ReactNode> : null;

  return <section ref={stageRef} className={styles.universe} data-view={tab} aria-labelledby="free-ai-heading">
    <EdgeSmoke />
    <UniverseCinema stageRef={stageRef} />
    <UniverseHeader
      brandContext={brandContext}
      unread={unread}
      notificationsOpen={notificationsOpen}
      onToggleNotifications={toggleNotifications}
      syncing={syncing}
      onSync={refreshCatalogue}
    />

    {notificationsOpen ? <section id="universe-notifications" className={styles.card} aria-label="Universe notifications">
      <header className={styles.cardHead}><div><p>Owner-scoped</p><h3>Notifications</h3></div><span>{notifications.length} recorded</span></header>
      {notifications.length === 0
        ? <p className={styles.detailNote}>
          {ownerStatus === 'signed-out'
            ? 'Sign in to read the notifications recorded for your account. Signed out is not an empty inbox.'
            : ownerStatus === 'unavailable'
              ? 'Notifications could not be read right now. This is an outage, not an empty inbox.'
              : ownerStatus === 'loading'
                ? 'Reading the notifications recorded for this account.'
                : 'No notification has been recorded for this account yet.'}
        </p>
        : <ul className={styles.activityList}>{notifications.map((row) => <li key={row.id}>
          <div><strong>{row.subject}</strong><span>{row.body}</span><small>{row.createdAt.slice(0, 10)} · {row.event}</small></div>
        </li>)}</ul>}
    </section> : null}

    {syncNote ? <output className={styles.syncNote}>{syncNote}</output> : null}
    <h2 id="free-ai-heading" className={styles.visuallyHiddenHeading}>Free AI Universe</h2>

    <nav className={styles.tabs} aria-label="Free AI Universe sections">
      {TABS.map((item) => <button key={item.id} type="button" aria-current={tab === item.id ? 'page' : undefined} className={tab === item.id ? styles.tabActive : styles.tab} onClick={() => setTab(item.id)}><span>{item.code}</span>{item.label}</button>)}
    </nav>

    {loading ? <output className={styles.state}>Loading the source-backed catalogue…</output> : null}
    {error ? <div className={styles.stateError} role="alert"><strong>Catalogue unavailable</strong><p>{error}</p><button type="button" onClick={retry}>Retry</button></div> : null}

    {views ? views[tab] : null}
  </section>;
}
