'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import type { CatalogEntry } from '@/lib/ai/provider-catalog/types';
import type {
  ProviderDefinition,
  ProviderProfile,
  ProviderWorkspaceSnapshot,
} from '@/lib/ai/provider-os/types';
import { freshVerifiedConnection } from '@/lib/ai/provider-os/connection-label';
import { routingEligibility } from '@/lib/ai/provider-os/policy';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { providerMark } from './provider-marks';
import { ProviderAuthFeedback } from './ProviderAuthFeedback';
import { ProviderCatalogView } from './ProviderCatalogView';
import { ProviderProfileView } from './ProviderProfileView';
import {
  connectionFact,
  initials,
  modelContext,
  modelTier,
  providerStatus,
  ROUTER_TABS,
  STATUS_LABEL,
  UNKNOWN,
  type RouterTab,
  type StageView,
} from './provider-stage-types';
import { cueAtmosphere } from '../dev/living-atmosphere';
import { useBuildSession } from '../workspace/BuildSession';
import s from './provider-stage.module.css';

/**
 * KNOUX Providers — route `/build/providers`.
 *
 * Visual contract: V5 reference `06-providers-orbit-router.png`
 * (sha256 a22306ce535eb06c96d584cfa91062e92ca2f1393d5b7aa478ac79761aef61e2).
 *
 * One section = one complete workspace. The stage, the provider catalog and
 * the provider profile are three full-screen views of the same surface, never
 * stacked under one another. Every number on screen is projected from the
 * canonical provider-os snapshot or from the provider catalog; nothing here
 * measures a provider on its own and nothing is invented.
 */

export type StageApi = {
  snapshot: ProviderWorkspaceSnapshot | null;
  /** The canonical definitions the stage renders: the snapshot's when a read
   *  was permitted, otherwise the server-supplied registry. A guest page that
   *  never issued the guarded read still knows which adapters exist. */
  definitions: readonly ProviderDefinition[];
  catalog: readonly CatalogEntry[];
  busy: boolean;
  writable: boolean;
  vaultWritable: boolean;
  message: string;
  command: (input: Record<string, unknown>) => Promise<boolean>;
  syncModels: (providerId: string) => Promise<void>;
  openProfile: (providerId: string) => void;
  openCatalog: () => void;
  openStage: () => void;
};

export function ProviderStage({
  catalog,
  featuredIds,
  initialDefinitions = [],
}: Readonly<{
  catalog: readonly CatalogEntry[];
  featuredIds: readonly string[];
  initialDefinitions?: readonly ProviderDefinition[];
}>) {
  const session = useBuildSession();
  /* The read policy is the guard's own (session.canRead): a local checkout or
     an explicitly public deployment allows anonymous reads, and authenticated
     visitors always read. The pilot-mode verifier from P5 uses the same rule
     (session.authenticated || session.canRead) so a guest page never fires a
     request the guard is certain to refuse, and never hides data the guard
     would serve. */
  const canRead = session.authenticated || session.canRead;
  const [snapshotState, setSnapshot] = useState<ProviderWorkspaceSnapshot | null>(null);
  const [messageState, setMessage] = useState('');
  const snapshot = canRead ? snapshotState : null;
  const message = canRead ? messageState : '';
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<StageView>('stage');
  const [selectedId, setSelectedId] = useState('');
  const [routerTab, setRouterTab] = useState<RouterTab>('Overview');
  const [pendingModel, setPendingModel] = useState('');
  const [orbitOffset, setOrbitOffset] = useState(0);
  const [celebration, setCelebration] = useState<{ name: string; sequence: number } | null>(null);
  const [syncState, setSyncState] = useState('');
  const inFlight = useRef(false);

  const definitions = snapshot?.definitions ?? initialDefinitions;
  const profiles = useMemo(() => snapshot?.profiles ?? [], [snapshot]);
  const writable = snapshot?.persistence === 'AVAILABLE';
  const vaultWritable = writable && Boolean(snapshot?.secretStore.writable);

  const activeProfileOf = useCallback(
    (providerId: string): ProviderProfile | undefined => {
      const own = profiles.filter(item => item.providerId === providerId);
      return own.find(item => item.active) ?? own[0];
    },
    [profiles],
  );

  const featured = useMemo(() => {
    const byId = new Map(definitions.map(item => [item.id, item]));
    return featuredIds.flatMap(id => {
      const definition = byId.get(id);
      return definition ? [definition] : [];
    });
  }, [definitions, featuredIds]);

  const selected = definitions.find(item => item.id === selectedId) ?? featured[0] ?? definitions[0];
  const profile = selected ? activeProfileOf(selected.id) : undefined;

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!canRead) return;
    try {
      const response = await fetch('/api/build/provider-os', { cache: 'no-store', signal });
      const result = await response.json();
      if (result.definitions) setSnapshot(result);
      else setMessage(result.message ?? 'Provider persistence unavailable. No fixtures were substituted.');
    } catch (error) {
      if ((error as Error)?.name !== 'AbortError')
        setMessage('Cannot reach provider persistence. No connection is claimed.');
    }
  }, [canRead]);

  useEffect(() => {
    /* Guest pages read only when the deployment policy allows it (session.canRead
       - local checkout or explicitly public); hosted anonymous visitors still
       skip the request the guard is certain to answer 401, and the definitions
       already came from the server. */
    if (!canRead) return;
    const controller = new AbortController();
    async function initialize() {
      try {
        const response = await fetch('/api/build/provider-os', { cache: 'no-store', signal: controller.signal });
        const result = await response.json();
        if (result.definitions) setSnapshot(result);
        else setMessage(result.message ?? 'Provider persistence unavailable. No fixtures were substituted.');
      } catch (error) {
        if ((error as Error)?.name !== 'AbortError')
          setMessage('Cannot reach provider persistence. No connection is claimed.');
      }
    }
    void initialize();
    return () => controller.abort();
  }, [canRead]);

  const command = useCallback(
    async (input: Record<string, unknown>): Promise<boolean> => {
      if (inFlight.current) return false;
      if (!canRead) {
        setMessage('تسجيل الدخول مطلوب لإدارة المزوّدين والمفاتيح.');
        return false;
      }
      inFlight.current = true;
      setBusy(true);
      const before = profile;
      try {
        const response = await fetch('/api/build/provider-os', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(input),
        });
        const result = await response.json();
        if (!response.ok || !result.definitions) {
          setMessage(result.message ?? 'Provider command refused. No state was changed.');
          return false;
        }
        setSnapshot(result);
        const next = (result.profiles as ProviderProfile[]).find(item => item.id === before?.id);
        if (freshVerifiedConnection(before, next)) {
          setCelebration({ name: next!.name, sequence: Date.now() });
          cueAtmosphere('provider-authenticated');
        }
        setMessage(commandMessage(String(input.action), result));
        window.dispatchEvent(new Event('knoux-provider-profiles-changed'));
        return true;
      } catch {
        setMessage('Provider command could not reach the server. No state was changed.');
        return false;
      } finally {
        inFlight.current = false;
        setBusy(false);
      }
    },
    [profile, canRead],
  );

  const syncModels = useCallback(async (providerId: string) => {
    setSyncState('Synchronizing models from the provider…');
    try {
      const response = await fetch('/api/build/ai/models/refresh', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ provider: providerId }),
      });
      const result = await response.json();
      if (!response.ok) {
        setSyncState(result.message ?? 'Model synchronization was refused. No catalog was fabricated.');
        return;
      }
      const entry = (result.providers ?? [])[0] as { models?: unknown[]; error?: { category?: string } | null } | undefined;
      if (!entry) {
        setSyncState('No discovery result was returned for this provider.');
        return;
      }
      setSyncState(
        entry.error
          ? `Discovery refused: ${entry.error.category ?? 'UNKNOWN'}. The previous catalog is retained.`
          : `Sync complete: ${entry.models?.length ?? 0} models discovered.`,
      );
      await load();
    } catch {
      setSyncState('Model synchronization could not reach the server. No catalog was fabricated.');
    }
  }, [load]);

  const api: StageApi = {
    snapshot,
    definitions,
    catalog,
    busy,
    writable,
    vaultWritable,
    message,
    command,
    syncModels,
    openProfile: providerId => { setSelectedId(providerId); setPendingModel(''); setRouterTab('Overview'); setView('profile'); },
    openCatalog: () => setView('catalog'),
    openStage: () => setView('stage'),
  };

  const counts = useMemo(() => {
    const tally = { connected: 0, 'needs-key': 0, verification: 0, unavailable: 0 };
    for (const definition of featured) tally[providerStatus(activeProfileOf(definition.id))]++;
    return tally;
  }, [featured, activeProfileOf]);

  const notices = (
    <>
      {message ? <p className={s.message} role="status">{message}</p> : null}
      {!canRead || snapshot?.persistence === 'AUTH_REQUIRED' ? (
        <p className={s.authNotice} role="status">
          {session.authenticated
            ? snapshot?.blocker ?? 'سجّل الدخول لإدارة ملفات المزوّدين.'
            : 'إدارة الحساب والمفاتيح تتطلب تسجيل الدخول. سجّل الدخول لعرض المزوّدين المهيّئين وربط المفاتيح.'}{' '}
          <a href="/login?next=%2Fbuild%2Fproviders">تسجيل الدخول</a>
        </p>
      ) : null}
    </>
  );

  const orbitFeatured = useMemo(() => {
    if (!featured.length) return featured;
    const offset = ((orbitOffset % featured.length) + featured.length) % featured.length;
    return [...featured.slice(offset), ...featured.slice(0, offset)];
  }, [featured, orbitOffset]);

  const rail = (side: 'left' | 'right') => {
    const half = Math.ceil(orbitFeatured.length / 2);
    const list = side === 'left' ? orbitFeatured.slice(0, half) : orbitFeatured.slice(half);
    return (
      <div className={s.rail} data-side={side} aria-label={side === 'left' ? 'Featured providers, left column' : 'Featured providers, right column'}>
        {list.map(definition => {
          const own = activeProfileOf(definition.id);
          const status = providerStatus(own);
          const mark = providerMark(definition.id);
          return (
            <button
              key={definition.id}
              type="button"
              className={s.node}
              data-status={status}
              aria-pressed={selected?.id === definition.id}
              onClick={() => { setSelectedId(definition.id); setPendingModel(''); }}
            >
              <span className="visually-hidden">Select </span>
              <span className={s.nodeBadge} aria-hidden="true">
                {mark
                  ? <Image src={`/providers/${mark}.svg`} alt="" width={28} height={28} className={s.nodeLogo} data-mark={mark} />
                  : <span className={s.nodeMonogram}>{initials(definition.name)}</span>}
              </span>
              <span className={s.nodeBody}>
                <strong>{definition.name}</strong>
                <small className={s.nodePill} data-status={status}>{STATUS_LABEL[status]}</small>
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  const models = profile?.models ?? [];
  const defaultModel = profile?.routing.defaultModel ?? null;
  const chosen = pendingModel || defaultModel || '';
  const eligibility = profile ? routingEligibility(profile, profile.connection.configuration === 'CONFIGURED') : null;

  return (
    <div className={s.root} data-provider-view={view}>
      <ProviderAuthFeedback celebration={celebration} />

      {view === 'catalog' ? <ProviderCatalogView api={api} notices={notices} /> : null}
      {view === 'profile' ? <ProviderProfileView key={selectedId || selected?.id || ''} api={api} providerId={selectedId || selected?.id || ''} notices={notices} /> : null}

      {view === 'stage' ? (
        <section className={s.stage} data-hero="" aria-label="Provider Constellation">
          <div className={s.sky} aria-hidden="true" />
          <div className={s.nebula} aria-hidden="true" />
          <div className={s.stars} aria-hidden="true" />
          <div className={s.orbitField} data-orbit-field="" aria-hidden="true" />

          <header className={s.header}>
            <div className={s.headerMain}>
              <p className={s.crumb}>KNOuX / BUILD / Providers</p>
              <h1>KNOUX Providers</h1>
              <p className={s.lede}>Connect, manage, and route real AI providers in one unified stage.</p>
              {notices}
            </div>
            <div className={s.headerAside}>
              <button type="button" className={s.addProvider} onClick={api.openCatalog}>
                <span aria-hidden="true">＋</span> Add Provider
              </button>
              <ul className={s.stats} aria-label="Provider status summary">
                <li><strong>{featured.length}</strong><span>Providers</span></li>
                <li data-tone="connected"><strong>{counts.connected}</strong><span>Connected</span></li>
                <li data-tone="key"><strong>{counts['needs-key']}</strong><span>Needs key</span></li>
                <li data-tone="verify"><strong>{counts.verification}</strong><span>Verification</span></li>
                <li data-tone="down"><strong>{counts.unavailable}</strong><span>Unavailable</span></li>
              </ul>
            </div>
          </header>

          <div className={s.arena}>
            <svg className={s.connectors} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M 12 18 C 24 30, 28 40, 32 50" />
              <path d="M 12 50 C 22 50, 26 50, 32 50" />
              <path d="M 12 82 C 24 70, 28 60, 32 50" />
              <path d="M 88 18 C 76 30, 72 40, 68 50" />
              <path d="M 88 50 C 78 50, 74 50, 68 50" />
              <path d="M 88 82 C 76 70, 72 60, 68 50" />
            </svg>
            <button type="button" className={s.orbitArrow} data-side="left" aria-label="Previous provider orbit" onClick={() => setOrbitOffset(value => value - 1)}>‹</button>
            {rail('left')}

            <article className={s.router} aria-label="KNOUX model router">
              <header className={s.routerHead}>
                <span className={s.routerMark} aria-hidden="true">
                  <svg viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`}>
                    {MARK_PATHS.map(({ id, d }) => <path key={id} d={d} />)}
                  </svg>
                </span>
                <div>
                  <h2>KNOUX MODEL ROUTER</h2>
                  <p>One Router · Multiple Providers · Real Models</p>
                </div>
              </header>

              {selected ? (
                <>
                  <nav className={s.tabs} aria-label={`${selected.name} router sections`}>
                    {ROUTER_TABS.map(item => (
                      <button key={item} type="button" aria-pressed={routerTab === item} onClick={() => setRouterTab(item)}>{item}</button>
                    ))}
                  </nav>

                  {/* The router body scrolls its own tab content; a scroll
                      container must be reachable by keyboard (axe
                      scrollable-region-focusable), so it is a named tab stop. */}
                  <section className={s.routerBody} aria-label={routerTab} tabIndex={0}>
                    {routerTab === 'Overview' ? (
                      <div className={s.split}>
                        <div className={s.column}>
                          <div className={s.identity}>
                            <span className={s.identityMark} aria-hidden="true">
                              {providerMark(selected.id)
                                ? <Image src={`/providers/${providerMark(selected.id)}.svg`} alt="" width={30} height={30} />
                                : <span className={s.nodeMonogram}>{initials(selected.name)}</span>}
                            </span>
                            <div>
                              <h3>{selected.name}</h3>
                              <small>{selected.class.replace('_', ' ')} · {selected.transport}</small>
                            </div>
                            <span className={s.stateBadge} data-status={providerStatus(profile)}>{STATUS_LABEL[providerStatus(profile)]}</span>
                          </div>
                          <dl className={s.facts}>
                            <div><dt>Provider endpoint</dt><dd>{catalog.find(item => item.id === selected.id)?.apiEndpoint ?? UNKNOWN}</dd></div>
                            <div><dt>API key</dt><dd>{profile?.auth.mode === 'VAULT_SECRET' ? 'Stored in the server vault' : profile ? profile.auth.mode : 'Not configured'}</dd></div>
                            <div><dt>Status</dt><dd data-provider-connection>{connectionFact(profile)}</dd></div>
                            <div><dt>Profiles</dt><dd>{profiles.filter(item => item.providerId === selected.id).length || 'NONE'}</dd></div>
                            <div><dt>Last check</dt><dd>{profile?.connection.lastTestedAt ? new Date(profile.connection.lastTestedAt).toISOString().slice(0, 16).replace('T', ' ') : UNKNOWN}</dd></div>
                          </dl>
                          {eligibility ? <p className={s.eligibility}>{eligibility.reason}</p> : <p className={s.eligibility}>Create a profile, bind its source and test the connection.</p>}
                        </div>
                        <div className={s.column}>
                          <div className={s.modelsHead}>
                            <h3>Models ({selected.name})</h3>
                            <span>{models.length} discovered</span>
                          </div>
                          {models.length ? (
                            <ul className={s.models}>
                              {models.slice(0, 8).map(model => {
                                const tier = modelTier(model);
                                return (
                                  <li key={model.modelId}>
                                    <label>
                                      <input type="radio" name="router-model" value={model.modelId} checked={chosen === model.modelId} onChange={() => setPendingModel(model.modelId)} />
                                      <span className={s.modelName}>{model.displayName}</span>
                                      <span className={s.tier} data-tone={tier.tone}>{tier.label}</span>
                                      <span className={s.context}>{modelContext(model.contextWindow)}</span>
                                    </label>
                                  </li>
                                );
                              })}
                            </ul>
                          ) : (
                            <p className={s.empty}>No model has been discovered for this provider. Connect a key and synchronize models to populate this list.</p>
                          )}
                          {defaultModel ? <p className={s.pin}>Default model: <code>{defaultModel}</code></p> : null}
                          {syncState ? <p className={s.syncState} role="status">{syncState}</p> : null}
                        </div>
                      </div>
                    ) : null}

                    {routerTab === 'Models' ? (
                      <div className={s.tabPane}>
                        <h3>Discovered catalog</h3>
                        <p>{models.length} model{models.length === 1 ? '' : 's'} · discovery {profile?.connection.discovery ?? 'UNTESTED'} · last {profile?.discoveredAt ?? UNKNOWN}</p>
                        <ul className={s.modelGrid}>
                          {models.slice(0, 24).map(model => {
                            const tier = modelTier(model);
                            return (
                              <li key={model.modelId}>
                                <strong>{model.displayName}</strong>
                                <code>{model.modelId}</code>
                                <span className={s.tier} data-tone={tier.tone}>{tier.label}</span>
                                <small>{model.source} · context {modelContext(model.contextWindow)} · {model.pricing.inputPerMillion === null ? 'price unknown' : `$${model.pricing.inputPerMillion}/$${model.pricing.outputPerMillion ?? 'UNKNOWN'} per million`}</small>
                              </li>
                            );
                          })}
                        </ul>
                        {!models.length ? <p className={s.empty}>Nothing discovered. Model discovery never returns a fabricated catalog.</p> : null}
                        <button type="button" disabled={busy} onClick={() => void syncModels(selected.id)}>Synchronize models</button>
                      </div>
                    ) : null}

                    {routerTab === 'Configuration' ? (
                      <div className={s.tabPane}>
                        <h3>Configuration</h3>
                        <p>{snapshot?.secretStore.state ?? 'SECRET STORAGE NOT CONFIGURED'}</p>
                        <p>Endpoint and credential management live in the provider profile, where every action is scoped to this workspace.</p>
                        <button type="button" onClick={() => api.openProfile(selected.id)}>Open provider profile</button>
                      </div>
                    ) : null}

                    {routerTab === 'Test' ? (
                      <div className={s.tabPane}>
                        <h3>Connection test</h3>
                        <p>Connection testing checks authentication and model discovery only. It never generates content and never incurs a completion charge.</p>
                        <dl className={s.facts}>
                          <div><dt>Authentication</dt><dd>{profile?.connection.auth ?? 'UNTESTED'}</dd></div>
                          <div><dt>Discovery</dt><dd>{profile?.connection.discovery ?? 'UNTESTED'}</dd></div>
                          <div><dt>Generation</dt><dd>{profile?.connection.runtime ?? 'UNTESTED'}</dd></div>
                          <div><dt>Streaming</dt><dd>{profile?.connection.streaming ?? 'UNTESTED'}</dd></div>
                        </dl>
                        <button type="button" disabled={!writable || busy || !profile} onClick={() => profile && void command({ action: 'TEST_CONNECTION', id: profile.id, version: profile.version })}>Test connection</button>
                      </div>
                    ) : null}

                    {routerTab === 'Limits' ? (
                      <div className={s.tabPane}>
                        <h3>Limits and ceilings</h3>
                        <p>{profile?.providerLimits?.length ? 'Provider-reported measurements.' : 'No provider limit has been measured for this profile.'}</p>
                        <dl className={s.facts}>
                          <div><dt>Monthly ceiling</dt><dd>{profile?.routing.monthlySpendLimit == null ? 'UNSET' : `$${profile.routing.monthlySpendLimit}`}</dd></div>
                          <div><dt>Automatic routing</dt><dd>{profile ? (profile.routing.automatic ? 'ON' : 'OFF') : 'NO PROFILE'}</dd></div>
                        </dl>
                        {profile?.providerLimits?.map(limit => (
                          <p key={limit.limitType}>{limit.limitType} · remaining {limit.remaining ?? UNKNOWN} / total {limit.total ?? UNKNOWN} · reset {limit.resetAt ?? UNKNOWN}</p>
                        ))}
                        <button type="button" onClick={() => api.openProfile(selected.id)}>Edit routing policy</button>
                      </div>
                    ) : null}
                  </section>

                  <footer className={s.routerActions}>
                    <button type="button" onClick={api.openCatalog}>Add Provider</button>
                    <button type="button" disabled={!writable || busy || !profile} onClick={() => profile && void command({ action: 'TEST_CONNECTION', id: profile.id, version: profile.version })}>Test Connection</button>
                    <button
                      type="button"
                      className={s.primary}
                      disabled={!writable || busy || !profile || !chosen}
                      onClick={() => profile && void command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { routing: { ...profile.routing, defaultModel: chosen } } })}
                    >Select Model</button>
                    <button type="button" onClick={() => api.openProfile(selected.id)}>Configure</button>
                    <button type="button" onClick={() => setRouterTab('Overview')}>Back</button>
                  </footer>
                </>
              ) : (
                <p className={s.empty}>No provider definition is available from this deployment.</p>
              )}
            </article>

            {rail('right')}
            <button type="button" className={s.orbitArrow} data-side="right" aria-label="Next provider orbit" onClick={() => setOrbitOffset(value => value + 1)}>›</button>
          </div>

          <footer className={s.statusStrip}>
            <div className={s.statusMain}>
              <strong>Provider Router Status</strong>
              <small>Real-time provider health and availability</small>
            </div>
            <ul className={s.statusCounts}>
              <li data-tone="connected">Connected: {counts.connected}</li>
              <li data-tone="key">Needs key: {counts['needs-key']}</li>
              <li data-tone="verify">Verification: {counts.verification}</li>
              <li data-tone="down">Unavailable: {counts.unavailable}</li>
            </ul>
            <button type="button" disabled={busy} onClick={() => void load()}>Refresh Status</button>
          </footer>
        </section>
      ) : null}
    </div>
  );
}

function commandMessage(action: string, result: ProviderWorkspaceSnapshot): string {
  switch (action) {
    case 'CONNECT_PROVIDER': return 'Key stored in the server vault. Connection and model discovery were measured.';
    case 'TEST_CONNECTION': return 'Connection test finished. Review the measured authentication and discovery facts.';
    case 'PROFILE_UPDATE': return 'Profile policy saved.';
    case 'PROFILE_SWITCH': return 'Active profile switched.';
    case 'PROFILE_DELETE': return 'Profile deleted. Its credential is retained until you delete it explicitly.';
    case 'CREDENTIAL_REVOKE': return 'Credential revoked. Every dependent profile is now unconfigured.';
    case 'CREDENTIAL_DELETE': return 'Credential deleted.';
    case 'CREDENTIAL_REPLACE':
    case 'CREDENTIAL_ROTATE': return 'Credential replaced. Dependent profiles must be tested again.';
    default: return result.blocker ?? 'Provider command completed.';
  }
}
