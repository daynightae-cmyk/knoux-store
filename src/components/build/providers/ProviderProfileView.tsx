'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { AGENT_PERMISSIONS, type AuthSource, type ProviderProfile } from '@/lib/ai/provider-os/types';
import { routingEligibility } from '@/lib/ai/provider-os/policy';
import { providerMark } from './provider-marks';
import type { StageApi } from './ProviderStage';
import {
  connectionFact,
  DISCOVERY_LABEL,
  HOSTING_LABEL,
  INTEGRATION_LABEL,
  initials,
  modelContext,
  modelTier,
  money,
  providerStatus,
  shortDate,
  STATUS_LABEL,
  UNKNOWN,
} from './provider-stage-types';
import s from './provider-stage.module.css';

/**
 * Provider Profile — one dedicated workspace per provider.
 *
 * Everything on this screen is either a curated catalog fact, a measured
 * connection fact, or an explicit unknown. The catalog entry never implies a
 * working connection, and a provider without a runtime adapter says so.
 *
 * Coding agents detected by the trusted bridge open here too, with their
 * Permissions, Environment, MCP, Plugins, Skills and CLI sections.
 */

const BASE_SECTIONS = ['Overview', 'Profiles', 'Models', 'Credentials', 'Routing', 'Usage', 'Diagnostics'] as const;
const AGENT_SECTIONS = ['Overview', 'Profiles', 'CLI & Args', 'Environment', 'Permissions', 'MCP', 'Plugins', 'Skills', 'Usage', 'Diagnostics'] as const;

export function ProviderProfileView({
  api,
  providerId,
  notices,
}: Readonly<{ api: StageApi; providerId: string; notices?: React.ReactNode }>) {
  const [section, setSection] = useState<string>('Overview');
  const [secret, setSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [credentialName, setCredentialName] = useState('');
  const [editCredential, setEditCredential] = useState('');
  const [rotate, setRotate] = useState(false);
  const [billing, setBilling] = useState(false);
  const [streamBilling, setStreamBilling] = useState(false);
  const [syncState, setSyncState] = useState('');
  const [vaultRefusal, setVaultRefusal] = useState('');
  const [customModel, setCustomModel] = useState('');
  const [profileName, setProfileName] = useState('');
  const [authMode, setAuthMode] = useState<AuthSource['mode']>('API_KEY');
  const [credentialId, setCredentialId] = useState('');
  const [reference, setReference] = useState('');
  const [editProfile, setEditProfile] = useState<{ id: string; version: number } | null>(null);
  const secretInput = useRef<HTMLInputElement>(null);
  const profileNameInput = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const restoreFocus = useRef(false);

  // The opener button is disabled while a command is in flight, so focus
  // restoration must wait until the command settles instead of racing it.
  useEffect(() => {
    if (!restoreFocus.current || api.busy) return;
    const el = opener.current;
    if (el?.isConnected && !el.disabled) {
      el.focus();
      restoreFocus.current = false;
    }
  }, [api.busy]);

  const entry = useMemo(() => api.catalog.find(item => item.id === providerId) ?? null, [api.catalog, providerId]);
  const definition = useMemo(
    () => api.snapshot?.definitions.find(item => item.id === providerId) ?? null,
    [api.snapshot, providerId],
  );
  const profiles = useMemo(
    () => (api.snapshot?.profiles ?? []).filter(item => item.providerId === providerId),
    [api.snapshot, providerId],
  );
  const profile = profiles.find(item => item.active) ?? profiles[0];
  const credentials = useMemo(
    () => (api.snapshot?.credentials ?? []).filter(item => item.providerId === providerId),
    [api.snapshot, providerId],
  );
  const agent = useMemo(() => api.snapshot?.agents.find(item => item.id === providerId) ?? null, [api.snapshot, providerId]);
  const inventory = api.snapshot?.inventory ?? [];
  const usage = profile ? api.snapshot?.usage?.[profile.id] ?? [] : [];
  const isAgent = definition?.class === 'CODING_AGENT';
  const sections = isAgent ? AGENT_SECTIONS : BASE_SECTIONS;

  const canConnect = Boolean(definition && definition.authModes.includes('API_KEY'));
  const status = providerStatus(profile);
  const defaultModel = profile?.routing.defaultModel ?? null;
  const manualModels = profile?.routing.manualModels ?? [];

  function openWizard(button: HTMLButtonElement, existing?: ProviderProfile) {
    opener.current = button;
    setEditProfile(existing ? { id: existing.id, version: existing.version } : null);
    setProfileName(existing?.name ?? '');
    setAuthMode(existing?.auth.mode ?? definition?.authModes[0] ?? 'API_KEY');
    setCredentialId(existing && 'credentialId' in existing.auth ? existing.auth.credentialId ?? '' : '');
    setReference(existing ? ('variable' in existing.auth ? existing.auth.variable : 'profileName' in existing.auth ? existing.auth.profileName : 'endpoint' in existing.auth ? existing.auth.endpoint : '') : (definition?.authModes[0] === 'ENV_REFERENCE' ? definition.environmentNames[0] ?? '' : ''));
    restoreFocus.current = false;
    // The dialog element is always mounted, so it opens on the click itself.
    // Deferring showModal() to an animation frame let an immediate Escape land
    // before the dialog existed, which left it open with the key unconsumed.
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    requestAnimationFrame(() => profileNameInput.current?.focus());
  }

  function closeWizard() {
    dialog.current?.close();
    setEditProfile(null);
  }

  async function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const auth: AuthSource =
      authMode === 'ENV_REFERENCE' ? { mode: 'ENV_REFERENCE', variable: reference }
      : authMode === 'CLI_PROFILE' ? { mode: 'CLI_PROFILE', profileName: reference }
      : authMode === 'LOCAL_ENDPOINT' || authMode === 'CUSTOM_ENDPOINT' ? { mode: authMode, endpoint: reference, credentialId: credentialId || null }
      : { mode: authMode, credentialId: credentialId || null };
    const ok = editProfile
      ? await api.command({ action: 'PROFILE_UPDATE', id: editProfile.id, version: editProfile.version, patch: { name: profileName, auth } })
      : await api.command({ action: 'PROFILE_CREATE', providerId, name: profileName, auth });
    if (ok) closeWizard();
  }

  async function saveSecret(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Explicit refusal when the vault is not writable: the entered value is
    // retained so the operator can retry once storage is configured.
    if (!api.vaultWritable) {
      setVaultRefusal('Credential storage is not writable on this deployment — the key was not saved. Your entry is retained.');
      return;
    }
    setVaultRefusal('');
    const value = secret;
    const action = editCredential ? (rotate ? 'CREDENTIAL_ROTATE' : 'CREDENTIAL_REPLACE') : 'CONNECT_PROVIDER';
    const input: Record<string, unknown> = editCredential
      ? { action, id: editCredential, version: credentials.find(item => item.id === editCredential)?.revision ?? 0, secret: value }
      : { action, providerId, secret: value, ...(credentialName.trim() ? { name: credentialName.trim() } : {}) };
    const ok = await api.command(input);
    if (ok) {
      setSecret('');
      setEditCredential('');
      setCredentialName('');
      setSection('Models');
    }
  }

  async function removeProvider() {
    if (!profiles.length) return;
    if (!window.confirm(`Remove ${entry?.name ?? definition?.name ?? providerId} from this workspace? Every profile for it will be deleted. Its credential is retained until you delete it explicitly.`))
      return;
    for (const item of profiles)
      await api.command({ action: 'PROFILE_DELETE', id: item.id, version: item.version });
    api.openStage();
  }

  async function setDefaultModel(modelId: string | null) {
    if (!profile) return;
    await api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { routing: { ...profile.routing, defaultModel: modelId } } });
  }

  async function addCustomModel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !customModel.trim()) return;
    const ok = await api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { routing: { ...profile.routing, manualModels: [...manualModels, customModel.trim()] } } });
    if (ok) setCustomModel('');
  }

  async function removeCustomModel(modelId: string) {
    if (!profile) return;
    await api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { routing: { ...profile.routing, manualModels: manualModels.filter(id => id !== modelId), ...(defaultModel === modelId ? { defaultModel: null } : {}), modelAllowlist: profile.routing.modelAllowlist.filter(id => id !== modelId) } } });
  }

  const mark = providerMark(providerId);
  const displayName = entry?.name ?? definition?.name ?? providerId;

  return (
    <section className={s.profile} aria-label="Provider profile">
      <header className={s.profileHead}>
        <span className={s.identityMark} aria-hidden="true">
          {mark ? <Image src={`/providers/${mark}.svg`} alt="" width={34} height={34} /> : <span className={s.nodeMonogram}>{initials(displayName)}</span>}
        </span>
        <div className={s.profileIdentity}>
          <p className={s.crumb}>KNOuX / BUILD / Providers / Profile</p>
          <h1>{displayName}</h1>
          <p className={s.lede}>{entry?.description ?? (isAgent ? 'Coding agent detected by the trusted local bridge. Detection is separate from authentication and execution.' : 'No curated description is available for this provider.')}</p>
          {notices}
        </div>
        <div className={s.profileHeadActions}>
          <span className={s.stateBadge} data-status={status}>{STATUS_LABEL[status]}</span>
          {entry ? <span className={s.integration} data-state={entry.integrationState}>{INTEGRATION_LABEL[entry.integrationState]}</span> : null}
          {isAgent ? <span className={s.integration} data-state="PREPARED">DETECTION ONLY</span> : null}
          <button type="button" onClick={api.openCatalog}>Back to catalog</button>
          <button type="button" onClick={api.openStage}>Back to stage</button>
        </div>
      </header>

      <div className={s.profileActions}>
        <button type="button" disabled={!entry?.keysUrl} title={entry?.keysUrl ? `Open the official key page for ${displayName}` : 'This provider records no key management page in the verified catalog.'} onClick={() => { const url = entry?.keysUrl; if (url) window.open(url, '_blank', 'noopener,noreferrer'); }}>Get API Key</button>
        <button type="button" onClick={() => { setSection('Credentials'); requestAnimationFrame(() => secretInput.current?.focus()); }}>Configure</button>
        <button type="button" disabled={!canConnect || !api.vaultWritable || api.busy} onClick={() => { setSection('Credentials'); requestAnimationFrame(() => secretInput.current?.focus()); }}>Connect</button>
        <button type="button" disabled={!api.writable || api.busy || !profile} onClick={() => profile && void api.command({ action: 'TEST_CONNECTION', id: profile.id, version: profile.version })}>Test connection</button>
        <button type="button" disabled={api.busy || !definition || isAgent} onClick={async () => { setSyncState('Synchronizing models…'); await api.syncModels(providerId); setSyncState(''); }}>Synchronize models</button>
        <button type="button" disabled={api.busy} onClick={() => void api.command({ action: 'WORKSPACE_SELECT' })}>Refresh</button>
        <button type="button" disabled={!api.writable || api.busy || !profile || isAgent} onClick={() => profile && void api.command({ action: 'CONNECT_PROVIDER', providerId, credentialId: profile.auth.mode === 'VAULT_SECRET' ? profile.auth.credentialId : undefined })}>Reconnect</button>
        <button type="button" disabled={!api.writable || api.busy || !profile} onClick={() => profile && void api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { enabled: !profile.enabled } })}>{profile?.enabled === false ? 'Enable' : 'Disable'}</button>
        <button type="button" disabled={!api.writable || api.busy || !profiles.length} onClick={() => void removeProvider()}>Remove</button>
      </div>

      {syncState ? <p className={s.message} role="status">{syncState}</p> : null}
      {!definition ? (
        <p className={s.notice}>
          This provider has no canonical runtime adapter in this deployment, so it cannot be connected or measured here. The catalog records what is known about it; integration requires a registered adapter.
        </p>
      ) : null}

      <nav className={s.tabs} aria-label={`${displayName} profile sections`}>
        {sections.map(item => (
          <button key={item} type="button" aria-pressed={section === item} onClick={() => setSection(item)}>{item}</button>
        ))}
      </nav>

      <section className={s.profileBody} aria-label={section}>
        {section === 'Overview' ? (
          <div className={s.overviewGrid}>
            <dl className={s.facts}>
              <div><dt>Provider overview</dt><dd>{entry?.providerType ?? (isAgent ? 'Coding agent' : UNKNOWN)} · {entry ? HOSTING_LABEL[entry.hosting] : isAgent ? 'Trusted local bridge' : UNKNOWN}</dd></div>
              <div><dt>Official identity</dt><dd>{entry?.officialUrl ?? entry?.docsUrl ? <a href={(entry?.officialUrl ?? entry?.docsUrl) as string} target="_blank" rel="noopener noreferrer">{(entry?.officialUrl ?? entry?.docsUrl) as string}</a> : 'Not recorded in the catalog'}</dd></div>
              <div><dt>Category</dt><dd>{entry?.category ?? definition?.class ?? UNKNOWN}</dd></div>
              <div><dt>Official documentation</dt><dd>{entry?.docsUrl ? <a href={entry.docsUrl} target="_blank" rel="noopener noreferrer">{entry.docsUrl}</a> : UNKNOWN}</dd></div>
              <div><dt>API endpoint</dt><dd>{entry?.apiEndpoint ?? UNKNOWN}</dd></div>
              <div><dt>Authentication method</dt><dd>{definition ? definition.authModes.join(' · ') : entry?.authType ?? UNKNOWN}</dd></div>
              <div><dt>Environment variables</dt><dd>{entry?.envVars.length ? entry.envVars.join(' · ') : definition?.environmentNames.join(' · ') || UNKNOWN}</dd></div>
              <div><dt>Connection state</dt><dd data-provider-connection>{connectionFact(profile)}</dd></div>
              <div><dt>Model discovery</dt><dd>{entry ? DISCOVERY_LABEL[entry.discoveryStrategy] : UNKNOWN} · {profile?.connection.discovery ?? 'UNTESTED'}</dd></div>
              <div><dt>Capabilities</dt><dd>{entry ? `streaming ${entry.capabilities.streaming} · tools ${entry.capabilities.tools} · structured ${entry.capabilities.structuredOutput} · vision ${entry.capabilities.vision}` : UNKNOWN}</dd></div>
              <div><dt>Pricing and usage</dt><dd>{entry?.keysUrl ? <a href={entry.keysUrl} target="_blank" rel="noopener noreferrer">Official console</a> : 'No verified pricing link'} · usage {usage.length ? 'measured' : UNKNOWN}</dd></div>
              <div><dt>Integration status</dt><dd>{entry ? `${INTEGRATION_LABEL[entry.integrationState]} · adapter ${entry.adapterStatus}` : isAgent ? 'DETECTION ONLY · trusted bridge' : UNKNOWN} · verified {entry?.verifiedAt ?? 'never'}</dd></div>
              {agent ? (
                <>
                  <div><dt>Detected</dt><dd>{agent.detected ? 'DETECTED' : 'CLI_NOT_FOUND'}</dd></div>
                  <div><dt>Authentication</dt><dd>{agent.authenticated}</dd></div>
                  <div><dt>Execution</dt><dd>{agent.state}</dd></div>
                  <div><dt>Version</dt><dd>{agent.version ?? 'UNMEASURED'}</dd></div>
                </>
              ) : null}
            </dl>
            <div className={s.sideColumn}>
              <h2>Routing eligibility</h2>
              <p>{profile ? routingEligibility(profile, profile.connection.configuration === 'CONFIGURED').reason : 'No profile exists for this provider in this workspace.'}</p>
              <h2>Logs and diagnostics</h2>
              <p>{profile?.connection.blocker ?? 'No measured refusal.'}</p>
              <p>Last test {shortDate(profile?.connection.lastTestedAt)} · last success {shortDate(profile?.connection.lastSuccessAt)} · category {profile?.connection.lastErrorCategory ?? 'NONE'}</p>
              <h2>Catalog record</h2>
              <dl className={s.facts}>
                <div><dt>Catalog directory</dt><dd>{entry ? (entry.featured ? 'Featured · ' : '') + entry.slug : UNKNOWN}</dd></div>
                <div><dt>Hosting</dt><dd>{entry ? HOSTING_LABEL[entry.hosting] : UNKNOWN}</dd></div>
                <div><dt>Discovery strategy</dt><dd>{entry ? DISCOVERY_LABEL[entry.discoveryStrategy] : UNKNOWN}</dd></div>
                <div><dt>Published models</dt><dd>{entry ? entry.staticModelCount : UNKNOWN}</dd></div>
                <div><dt>Local runtime</dt><dd>{entry ? (entry.localRuntime ? 'Yes' : 'No') : UNKNOWN}</dd></div>
                <div><dt>Verified against official docs</dt><dd>{entry?.verifiedAt ?? 'Not verified'}</dd></div>
              </dl>
              <h2>Declared capabilities</h2>
              <ul className={s.capabilityList}>
                {entry
                  ? (Object.entries(entry.capabilities) as [string, string][]).map(([key, value]) => (
                      <li key={key} data-state={value}><span>{key}</span><b>{value}</b></li>
                    ))
                  : <li data-state="UNKNOWN"><span>capabilities</span><b>UNKNOWN</b></li>}
              </ul>
              <p className={s.capabilityNote}>SUPPORTED is provider metadata. A capability is only verified by an executed live generation test in Diagnostics.</p>
            </div>
          </div>
        ) : null}

        {section === 'Profiles' ? (
          <div className={s.tabPane}>
            <h2>Profiles</h2>
            <p>Switching is atomic and scoped to this workspace. Deleting a profile retains its credential until you explicitly delete it.</p>
            <button type="button" disabled={!api.writable || api.busy} onClick={event => openWizard(event.currentTarget)}>Add profile +</button>
            {profiles.map(item => (
              <article className={s.credential} key={item.id}>
                <h3>{item.name}</h3>
                <p>{item.active ? 'ACTIVE' : 'INACTIVE'} · {item.enabled ? 'ENABLED' : 'DISABLED'} · {item.auth.mode} · revision {item.version}</p>
                <div className={s.inlineActions}>
                  <button type="button" disabled={!api.writable || api.busy || item.active} onClick={() => void api.command({ action: 'PROFILE_SWITCH', id: item.id, version: item.version })}>Use {item.name}</button>
                  <button type="button" disabled={!api.writable || api.busy} onClick={() => { const next = window.prompt('Profile name', item.name); if (next) void api.command({ action: 'PROFILE_UPDATE', id: item.id, version: item.version, patch: { name: next } }); }}>Rename {item.name}</button>
                  <button type="button" disabled={!api.writable || api.busy} onClick={event => openWizard(event.currentTarget, item)}>Edit authentication for {item.name}</button>
                  <button type="button" disabled={!api.writable || api.busy} onClick={() => { if (window.confirm(`Delete profile ${item.name}? Its credential will be retained.`)) void api.command({ action: 'PROFILE_DELETE', id: item.id, version: item.version }); }}>Delete {item.name}</button>
                </div>
              </article>
            ))}
            {!profiles.length ? <p className={s.empty}>No profile exists for this provider yet. Add one to bind an authentication source.</p> : null}
            {profile ? (
              <form className={s.form} onSubmit={event => { event.preventDefault(); const limit = new FormData(event.currentTarget).get('limit'); void api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { routing: { ...profile.routing, monthlySpendLimit: limit === '' ? null : Number(limit) } } }); }}>
                <label>Monthly spending ceiling (USD)
                  <input name="limit" type="number" min="0" max="1000000" step="0.01" defaultValue={profile.routing.monthlySpendLimit ?? ''} key={`${profile.id}-${profile.version}`} />
                </label>
                <p>A configured ceiling blocks routing while durable usage enforcement is unavailable. Unknown does not mean unlimited.</p>
                <button type="submit" disabled={!api.writable || api.busy}>Save spending ceiling</button>
              </form>
            ) : null}
          </div>
        ) : null}

        {section === 'Models' ? (
          <div className={s.tabPane}>
            <h2>Available models</h2>
            <p>{profile?.models.length ?? 0} in catalog · last discovery {shortDate(profile?.discoveredAt)} · default {defaultModel ?? 'AUTOMATIC'}</p>
            {defaultModel ? <button type="button" disabled={!api.writable || api.busy} onClick={() => void setDefaultModel(null)}>Clear default model</button> : null}
            <ul className={s.modelGrid}>
              {(profile?.models ?? []).slice(0, 60).map(model => {
                const tier = modelTier(model);
                const isManual = model.catalog?.categories.includes('manual');
                return (
                  <li key={model.modelId} data-default={defaultModel === model.modelId ? 'true' : undefined}>
                    <strong>{model.displayName}</strong>
                    <code>{model.modelId}</code>
                    <span className={s.tier} data-tone={isManual ? 'catalog' : tier.tone}>{isManual ? 'MANUAL' : tier.label}</span>
                    <small>{model.source} · context {modelContext(model.contextWindow)} · {model.pricing.inputPerMillion === null ? 'price unknown' : `$${model.pricing.inputPerMillion}/$${model.pricing.outputPerMillion ?? 'UNKNOWN'} per million`}</small>
                    <span className={s.inlineActions}>
                      <button type="button" disabled={!api.writable || api.busy || defaultModel === model.modelId} onClick={() => void setDefaultModel(model.modelId)}>{defaultModel === model.modelId ? 'Default model' : 'Set as default'}</button>
                      {isManual ? <button type="button" disabled={!api.writable || api.busy} onClick={() => void removeCustomModel(model.modelId)}>Remove declared model</button> : null}
                    </span>
                  </li>
                );
              })}
            </ul>
            {!profile?.models.length ? <p className={s.empty}>No model has been discovered. Connect a key and synchronize models; discovery never returns a fabricated catalog.</p> : null}
            {profile && !isAgent ? (
              <form className={s.form} onSubmit={event => void addCustomModel(event)}>
                <h3>Custom model entry</h3>
                <p>For providers without automatic discovery, declare a model id yourself. A declared model is owner metadata, not a discovered fact; it becomes usable only after the provider accepts it in a live test.</p>
                <label>Model id
                  <input value={customModel} maxLength={200} placeholder="vendor/model-id" onChange={event => setCustomModel(event.target.value)} />
                </label>
                <button type="submit" disabled={!api.writable || api.busy || !customModel.trim()}>Add custom model</button>
              </form>
            ) : null}
          </div>
        ) : null}

        {section === 'Credentials' ? (
          <div className={s.tabPane}>
            <h2>Credentials</h2>
            <p>{api.snapshot?.secretStore.state ?? 'SECRET STORAGE NOT CONFIGURED'}</p>
            {credentials.map(item => (
              <article className={s.credential} key={item.id}>
                <h3>{item.name}</h3>
                <p>{item.configured ? 'CONFIGURED · authentication untested' : 'REVOKED / UNCONFIGURED'} · revision {item.revision} · {item.referencedBy.length} profile reference{item.referencedBy.length === 1 ? '' : 's'}</p>
                <div className={s.inlineActions}>
                  <button type="button" disabled={!api.vaultWritable || api.busy} onClick={() => { setEditCredential(item.id); setRotate(false); setSecret(''); }}>Replace {item.name}</button>
                  <button type="button" disabled={!api.vaultWritable || api.busy} onClick={() => { setEditCredential(item.id); setRotate(true); setSecret(''); }}>Rotate {item.name}</button>
                  <button type="button" disabled={!api.writable || api.busy || !item.configured} onClick={() => { if (window.confirm('Revoke this credential and invalidate every dependent profile?')) void api.command({ action: 'CREDENTIAL_REVOKE', id: item.id, version: item.revision }); }}>Revoke {item.name}</button>
                  <button type="button" disabled={!api.writable || api.busy || item.referencedBy.length > 0} onClick={() => { if (window.confirm('Permanently delete this unreferenced credential?')) void api.command({ action: 'CREDENTIAL_DELETE', id: item.id, version: item.revision }); }}>Delete {item.name}</button>
                </div>
              </article>
            ))}
            {canConnect ? (
              <form className={s.form} onSubmit={event => void saveSecret(event)}>
                <h3>{editCredential ? (rotate ? 'Rotate credential' : 'Replace credential') : 'Connect this provider'}</h3>
                {!editCredential ? (
                  <label>Credential name <span aria-hidden="true">(optional)</span>
                    <input aria-label="Credential name" maxLength={80} placeholder={`${displayName} key`} value={credentialName} onChange={event => setCredentialName(event.target.value)} />
                  </label>
                ) : (
                  <button type="button" onClick={() => { setEditCredential(''); setSecret(''); }}>Add a different credential</button>
                )}
                <label htmlFor="provider-secret-key">Secret key
                  <input
                    ref={secretInput}
                    id="provider-secret-key"
                    type={showSecret ? 'text' : 'password'}
                    autoComplete="new-password"
                    spellCheck={false}
                    autoCapitalize="none"
                    dir="ltr"
                    required
                    maxLength={8192}
                    disabled={api.busy}
                    value={secret}
                    onChange={event => setSecret(event.target.value)}
                  />
                </label>
                <div className={s.inlineActions}>
                  <button type="button" disabled={api.busy} aria-pressed={showSecret} onClick={() => setShowSecret(value => !value)}>{showSecret ? 'Hide' : 'Show'}</button>
                  <button type="button" disabled={api.busy} onClick={async () => { try { const text = await navigator.clipboard.readText(); if (text) setSecret(text.trim()); } catch { setVaultRefusal('Clipboard access was refused by the browser. Type or paste the key directly.'); } }}>Paste from clipboard</button>
                  <button type="button" disabled={api.busy || !secret} onClick={() => setSecret('')}>Clear</button>
                </div>
                {vaultRefusal ? <p role="alert">{vaultRefusal}</p> : null}
                <p data-secret-writable={api.vaultWritable ? 'true' : 'false'}>
                  {api.vaultWritable
                    ? 'The key is stored server-side, verified against the provider and never returned to this page. A scoped profile is activated automatically and its discovered models appear in the Models section.'
                    : 'Credential storage is not writable on this deployment; saving will be refused until it is configured.'}
                </p>
                {api.busy ? <p role="status">Connecting: verifying the key and discovering the model catalog…</p> : null}
                <button type="submit" disabled={api.busy || (!editCredential && !secret)}>{editCredential ? 'Save replacement' : 'SAVE KEY & CONNECT'}</button>
              </form>
            ) : (
              <p className={s.notice}>
                {definition ? 'This provider does not accept an API key. Local and custom endpoints are configured through the profile authentication source instead.' : 'This provider cannot be connected here because no runtime adapter is registered for it.'}
              </p>
            )}
          </div>
        ) : null}

        {section === 'Routing' ? (
          <div className={s.tabPane}>
            <h2>Routing policy</h2>
            <p>{profile ? routingEligibility(profile, profile.connection.configuration === 'CONFIGURED').reason : 'PROFILE REQUIRED'}</p>
            {profile ? (
              <>
                <label className={s.check}>
                  <input type="checkbox" checked={profile.routing.automatic} disabled={!api.writable || api.busy} onChange={event => void api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { routing: { ...profile.routing, automatic: event.target.checked } } })} />
                  Allow automatic routing
                </label>
                <p>Default model: <code>{defaultModel ?? 'AUTOMATIC (Router V2 score order)'}</code>. The default model leads the routing chain when it is accepted for the request.</p>
                <form className={s.form} onSubmit={event => { event.preventDefault(); const fields = new FormData(event.currentTarget); void api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { routing: { ...profile.routing, modelAllowlist: fields.getAll('model') } } }); }}>
                  <fieldset>
                    <legend>Model allowlist (empty permits every eligible discovered or declared model)</legend>
                    {profile.models.filter(model => model.modalities.text).slice(0, 100).map(model => (
                      <label className={s.check} key={model.modelId}>
                        <input type="checkbox" name="model" value={model.modelId} defaultChecked={profile.routing.modelAllowlist.includes(model.modelId)} />
                        {model.displayName}
                      </label>
                    ))}
                  </fieldset>
                  <button type="submit" disabled={!api.writable || api.busy}>Save model policy</button>
                </form>
              </>
            ) : null}
          </div>
        ) : null}

        {section === 'Usage' ? (
          <div className={s.tabPane}>
            <h2>Usage provenance</h2>
            {usage.map(item => (
              <article className={s.credential} key={item.source}>
                <h3>{item.source}</h3>
                <dl className={s.facts}>
                  <div><dt>Window</dt><dd>{item.window ?? UNKNOWN}</dd></div>
                  <div><dt>Requests</dt><dd>{item.requests ?? UNKNOWN}</dd></div>
                  <div><dt>Input tokens</dt><dd>{item.inputTokens ?? UNKNOWN}</dd></div>
                  <div><dt>Output tokens</dt><dd>{item.outputTokens ?? UNKNOWN}</dd></div>
                  <div><dt>Cost</dt><dd>{item.cost === null ? UNKNOWN : money(item.cost)} · {item.costBasis}</dd></div>
                  <div><dt>Measured</dt><dd>{shortDate(item.measuredAt)}</dd></div>
                </dl>
              </article>
            ))}
            {!usage.length ? <p className={s.empty}>No usage measured. Requests, tokens, balances and limits remain UNKNOWN.</p> : null}
            {profile?.providerLimits?.map(limit => (
              <p key={limit.limitType}>{limit.limitType} · remaining {limit.remaining ?? UNKNOWN} / total {limit.total ?? UNKNOWN} · reset {limit.resetAt ?? UNKNOWN}</p>
            ))}
          </div>
        ) : null}

        {section === 'Diagnostics' ? (
          <div className={s.tabPane}>
            <h2>Measured diagnostics</h2>
            <p>{profile?.connection.blocker ?? 'No measured refusal.'}</p>
            <dl className={s.facts}>
              <div><dt>Configuration</dt><dd>{profile?.connection.configuration ?? 'CONFIG_REQUIRED'}</dd></div>
              <div><dt>Authentication</dt><dd>{profile?.connection.auth ?? 'UNTESTED'}</dd></div>
              <div><dt>Discovery</dt><dd>{profile?.connection.discovery ?? 'UNTESTED'}</dd></div>
              <div><dt>Generation</dt><dd>{profile?.connection.runtime ?? 'UNTESTED'}</dd></div>
              <div><dt>Streaming</dt><dd>{profile?.connection.streaming ?? 'UNTESTED'}</dd></div>
              <div><dt>Health</dt><dd>{profile?.connection.health ?? 'UNTESTED'}</dd></div>
              <div><dt>Last error category</dt><dd>{profile?.connection.lastErrorCategory ?? 'NONE'}</dd></div>
            </dl>
            <h3>Audit</h3>
            {(api.snapshot?.audit ?? []).filter(event => event.profileId === profile?.id || credentials.some(item => item.id === event.credentialId)).map(event => (
              <p key={event.id}>{event.event} · {event.createdAt}</p>
            ))}
            {profile && definition && !definition.detectionOnly ? (
              <>
                <label className={s.check}>
                  <input type="checkbox" checked={billing} onChange={event => setBilling(event.target.checked)} />
                  I acknowledge that a live generation test may incur provider charges.
                </label>
                <label className={s.check}>
                  <input type="checkbox" checked={streamBilling} onChange={event => setStreamBilling(event.target.checked)} />
                  Also run a separate tiny streaming request (may incur additional charges).
                </label>
                <button type="button" disabled={!api.writable || api.busy || !billing} onClick={() => void api.command({ action: 'RUN_LIVE_GENERATION_TEST', id: profile.id, version: profile.version, billingAcknowledged: true, streamingAcknowledged: streamBilling })}>RUN LIVE GENERATION TEST</button>
                <p>This separate action never runs during connection testing.</p>
              </>
            ) : null}
          </div>
        ) : null}

        {section === 'Permissions' && isAgent ? (
          <div className={s.tabPane}>
            <h2>Supported · allowed · available</h2>
            <p>Defaults deny. A profile policy can never exceed the operator’s server-side permission ceiling.</p>
            {profile ? (
              <form className={s.form} onSubmit={event => { event.preventDefault(); const fields = new FormData(event.currentTarget); void api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { permissions: Object.fromEntries(AGENT_PERMISSIONS.map(id => [id, fields.get(id)])) } }); }}>
                {AGENT_PERMISSIONS.map(id => {
                  const capability = agent?.capabilities.find(item => item.id === id);
                  return (
                    <label key={id}>{id} · {capability?.supported ?? 'UNKNOWN'} · stored policy {profile.permissions[id]} · {capability?.currentlyAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
                      <select name={id} defaultValue={profile.permissions[id]}>
                        <option>DENY</option><option>ASK</option><option>ALLOW</option>
                      </select>
                    </label>
                  );
                })}
                <button type="submit" disabled={!api.writable || api.busy}>Save permission policy</button>
              </form>
            ) : <p>Create a coding-agent profile first.</p>}
          </div>
        ) : null}

        {section === 'Environment' && isAgent ? (
          <div className={s.tabPane}>
            <h2>Environment references</h2>
            <p>Names only. Values remain on the trusted local host.</p>
            {inventory.flatMap(item => item.environmentNames).length ? (
              <ul>{[...new Set(inventory.flatMap(item => item.environmentNames))].map(item => <li key={item}>{item}</li>)}</ul>
            ) : <p>No environment names measured.</p>}
          </div>
        ) : null}

        {['MCP', 'Plugins', 'Skills'].includes(section) && isAgent ? (
          <div className={s.tabPane}>
            <h2>{section} bindings</h2>
            <p>Installed metadata comes from the trusted bridge. A binding does not claim a running or authenticated connection.</p>
            {profile ? (
              <form className={s.form} onSubmit={event => {
                event.preventDefault();
                const fields = new FormData(event.currentTarget);
                const key = section === 'MCP' ? 'mcp' : section === 'Plugins' ? 'plugins' : 'skills';
                const kind = section === 'MCP' ? 'MCP' : section === 'Plugins' ? 'PLUGIN' : 'SKILL';
                void api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { bindings: { ...profile.bindings, [key]: inventory.filter(item => item.kind === kind).map(item => ({ id: item.id, enabled: fields.getAll('binding').includes(item.id) })) } } });
              }}>
                {inventory.filter(item => item.kind === (section === 'MCP' ? 'MCP' : section === 'Plugins' ? 'PLUGIN' : 'SKILL')).map(item => (
                  <label className={s.check} key={item.id}>
                    <input name="binding" value={item.id} type="checkbox" defaultChecked={profile.bindings[section === 'MCP' ? 'mcp' : section === 'Plugins' ? 'plugins' : 'skills'].some(binding => binding.id === item.id && binding.enabled)} />
                    {item.name} · {item.state} · {item.source}
                  </label>
                ))}
                <p>{inventory.length ? 'Only installed inventory entries can be bound.' : 'No installed entries measured by a paired bridge.'}</p>
                <button type="submit" disabled={!api.writable || api.busy}>Save {section} bindings</button>
              </form>
            ) : null}
          </div>
        ) : null}

        {section === 'CLI & Args' && isAgent ? (
          <div className={s.tabPane}>
            <h2>CLI source and structured arguments</h2>
            <dl className={s.facts}>
              <div><dt>Source</dt><dd>{agent?.source ?? 'UNKNOWN'}</dd></div>
              <div><dt>Binary reference</dt><dd>{agent?.binary ?? 'CLI_NOT_FOUND'}</dd></div>
              <div><dt>Version</dt><dd>{agent?.version ?? 'UNMEASURED'}</dd></div>
            </dl>
            <p>No raw shell command is accepted. Execution remains EXECUTOR_NOT_CONNECTED until a real agent adapter exists.</p>
            {profile && agent?.binary ? (
              <form className={s.form} onSubmit={event => {
                event.preventDefault();
                const fields = new FormData(event.currentTarget);
                const arg = (key: string) => String(fields.get(key) ?? '') || null;
                void api.command({ action: 'PROFILE_UPDATE', id: profile.id, version: profile.version, patch: { cli: { source: agent.source, binaryReference: agent.binary, arguments: { model: arg('model'), profile: arg('cliProfile'), workingDirectoryReference: arg('cwd') }, role: fields.get('role'), autoSwitch: fields.get('autoSwitch') === 'on' } } });
              }}>
                {([['model', 'Model'], ['cliProfile', 'CLI profile'], ['cwd', 'Owned workspace reference (optional UUID)']] as const).map(([key, label]) => (
                  <label key={key}>{label}<input name={key} maxLength={80} /></label>
                ))}
                <label>Agent role<select name="role"><option>PRIMARY</option><option>REVIEW</option><option>FALLBACK</option></select></label>
                <label className={s.check}><input type="checkbox" name="autoSwitch" />Allow switching when an executor becomes available</label>
                <button type="submit" disabled={!api.writable || api.busy}>Save structured configuration</button>
              </form>
            ) : null}
          </div>
        ) : null}
      </section>

      <dialog
        className={s.dialog}
        ref={dialog}
        onCancel={event => { event.preventDefault(); closeWizard(); }}
        onClose={() => {
          setEditProfile(null);
          restoreFocus.current = true;
          // Closing without a command (Escape, Close) never changes api.busy,
          // so focus is restored here and the busy effect stays a fallback for
          // closes that happen while a command is still settling.
          const el = opener.current;
          if (el?.isConnected && !el.disabled) {
            el.focus();
            restoreFocus.current = false;
          }
        }}
        aria-labelledby="provider-profile-title"
      >
        <form className={s.form} onSubmit={event => void createProfile(event)}>
          <div className={s.inlineActions}>
            <h2 id="provider-profile-title">{editProfile ? `Edit ${displayName} authentication` : `Add ${displayName} profile`}</h2>
            <button type="button" onClick={closeWizard}>Close</button>
          </div>
          <label>Profile name
            <input ref={profileNameInput} autoFocus required maxLength={80} value={profileName} onChange={event => setProfileName(event.target.value)} />
          </label>
          <label>Authentication source
            <select value={authMode} onChange={event => { const mode = event.target.value as AuthSource['mode']; setAuthMode(mode); setReference(mode === 'ENV_REFERENCE' ? definition?.environmentNames[0] ?? '' : ''); }}>
              {definition?.authModes.map(mode => <option key={mode} disabled={mode === 'ENV_REFERENCE' && !api.snapshot?.operator}>{mode}</option>)}
            </select>
          </label>
          {authMode === 'ENV_REFERENCE' ? (
            <label>Declared environment name
              <select value={reference} onChange={event => setReference(event.target.value)}>
                {definition?.environmentNames.map(variable => <option key={variable}>{variable}</option>)}
              </select>
            </label>
          ) : authMode === 'CLI_PROFILE' ? (
            <label>CLI profile reference<input required maxLength={80} value={reference} onChange={event => setReference(event.target.value)} /></label>
          ) : (
            <>
              {authMode === 'LOCAL_ENDPOINT' || authMode === 'CUSTOM_ENDPOINT' ? (
                <label>Endpoint URL
                  <input required type="url" value={reference} onChange={event => setReference(event.target.value)} placeholder={authMode === 'LOCAL_ENDPOINT' ? 'http://127.0.0.1:11434/v1' : 'https://approved-host.example/v1'} />
                </label>
              ) : null}
              <label>Stored credential
                <select value={credentialId} onChange={event => setCredentialId(event.target.value)}>
                  <option value="">Unconfigured / no credential</option>
                  {credentials.filter(item => item.configured).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            </>
          )}
          <button type="submit" disabled={api.busy || !profileName.trim()}>{editProfile ? 'Save authentication' : 'Create profile'}</button>
        </form>
      </dialog>
    </section>
  );
}
