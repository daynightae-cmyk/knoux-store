'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import type {
  AuditEvent,
  CredentialReference,
  LimitSnapshot,
  ProviderDefinition,
  ProviderProfile,
  UsageSnapshot,
} from '@/lib/ai/provider-os/types';
import { providerMark } from './provider-marks';
import s from './provider-hero.module.css';

/**
 * Provider Constellation — owner reference
 * `references/owner-curation-20261124/originals/knoux_provider_constellation_dashboard.png`
 * (PRIMARY, route `/build/providers`, owner-curation selection manifest).
 *
 * The composition is rebuilt from live registry state: an orbital field of
 * provider pills around a persistent centre dossier, the KNOuX core above it,
 * and an engine rail of measured counts. Nothing here is a pasted picture of
 * the reference, and nothing here invents a provider, a model, a price or a
 * connection state.
 */

/**
 * Orbit order follows the reference artwork: Google, Anthropic, Ollama, Groq
 * and the local runtimes read down the left arc, OpenAI, NVIDIA, OpenRouter,
 * Mistral and DeepSeek down the right arc. Every id below is a registered
 * KNOuX adapter, so a node always resolves to a real definition.
 */
const ORBIT_LEFT = ['gemini', 'anthropic', 'ollama', 'groq', 'lm-studio'] as const;
const ORBIT_RIGHT = ['openai', 'nvidia', 'openrouter', 'mistral', 'deepseek'] as const;

/** Centre-dossier sections, in the reference order. */
const DOSSIER_TABS = [
  { label: 'Overview', glyph: 'nodes' },
  { label: 'Models', glyph: 'grid' },
  { label: 'Routing', glyph: 'crosshair' },
  { label: 'Keys', glyph: 'key' },
  { label: 'Limits', glyph: 'chart' },
  { label: 'Pricing', glyph: 'tag' },
  { label: 'Logs', glyph: 'document' },
] as const;

/**
 * The reference's top workspace bar. Each entry drives the real provider
 * management surface below the constellation, so the bar is a control and not
 * decoration.
 */
const WORKSPACE_SECTIONS = [
  { label: 'Providers', detailTab: 'Overview', glyph: 'nodes' },
  { label: 'Routing', detailTab: 'Routing', glyph: 'crosshair' },
  { label: 'Keys & Secrets', detailTab: 'Credentials', glyph: 'key' },
  { label: 'Usage & Limits', detailTab: 'Usage', glyph: 'chart' },
  { label: 'Pricing', detailTab: 'Models', glyph: 'tag' },
  { label: 'Health', detailTab: 'Diagnostics', glyph: 'pulse' },
  { label: 'Settings', detailTab: 'Profiles & Limits', glyph: 'gear' },
] as const;
type DossierTab = (typeof DOSSIER_TABS)[number]['label'];

const UNKNOWN = 'NOT MEASURED';
function initials(name: string) {
  const words = name.split(/[\s-]+/).filter(Boolean);
  if (!words.length) return '✦';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function shortDate(value: string | null | undefined) {
  if (!value) return UNKNOWN;
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  return new Date(parsed).toISOString().slice(0, 10);
}

function money(value: number | null | undefined) {
  if (value === null || value === undefined) return UNKNOWN;
  return `$${value.toFixed(2)}`;
}

function count(value: number | null | undefined) {
  return value === null || value === undefined ? UNKNOWN : value.toLocaleString('en-US');
}

/**
 * A node caption names the measured models of that provider. When nothing has
 * been measured yet, the caption falls back to a truthful class descriptor
 * instead of repeating the transport, which is usually identical to the
 * provider name and therefore says nothing.
 */
const CLASS_CAPTION: Record<ProviderDefinition['class'], string> = {
  INTELLIGENCE: 'Intelligence provider',
  LOCAL: 'Local runtime',
  CUSTOM: 'Custom endpoint',
  CODING_AGENT: 'Coding agent',
};

/** Friendly names for the authentication sources a provider accepts. */
const AUTH_LABEL: Record<ProviderDefinition['authModes'][number], string> = {
  API_KEY: 'API key',
  VAULT_SECRET: 'Vault secret',
  ENV_REFERENCE: 'Environment reference',
  LOCAL_ENDPOINT: 'Local endpoint',
  CUSTOM_ENDPOINT: 'Custom endpoint',
  CLI_PROFILE: 'CLI profile',
};

/** Friendly class labels, in the reference's vocabulary. */
const CLASS_LABEL: Record<ProviderDefinition['class'], string> = {
  INTELLIGENCE: 'Provider',
  LOCAL: 'Local runtime',
  CUSTOM: 'Custom endpoint',
  CODING_AGENT: 'Coding agent',
};

/**
 * The reference draws every workspace control with a line glyph. These are
 * inline SVG so the icons stay live components at any size and inherit the
 * surrounding colour. None of them carries a title, so they never contribute
 * text to an accessible name.
 */
const GLYPHS = {
  nodes: (
    <>
      <circle cx="7" cy="7" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <circle cx="12" cy="18" r="2.5" />
      <path d="M9.4 8.6 14.8 9M8.6 9.6 10.8 15.6M16 11.3 13.6 15.8" />
    </>
  ),
  crosshair: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      <circle cx="12" cy="12" r="1.6" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="16" r="4" />
      <path d="M10.8 13.2 20 4M17 7l2 2M14.5 9.5l2 2" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 20v-6M12.5 20V9M17 20v-9" />
    </>
  ),
  tag: (
    <>
      <path d="M3 11.5V4h7.5L21 14.5 13.5 22z" />
      <circle cx="7.5" cy="8" r="1.4" />
    </>
  ),
  pulse: (
    <>
      <path d="M2 12h4l2.5-6 4 12 2.5-6H22" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  document: (
    <>
      <path d="M6 2h8l4 4v16H6z" />
      <path d="M14 2v5h5M9 12h6M9 16h6" />
    </>
  ),
  play: (
    <>
      <path d="M7 4.5 19 12 7 19.5z" />
    </>
  ),
  cube: (
    <>
      <path d="M12 2.5 21 7v10l-9 4.5L3 17V7z" />
      <path d="M3 7l9 4.5L21 7M12 11.5v10" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3 3 8l9 5 9-5z" />
      <path d="M3 12.5 12 17.5l9-5M3 17 12 22l9-5" />
    </>
  ),
  graph: (
    <>
      <circle cx="5" cy="6" r="2.4" />
      <circle cx="19" cy="6" r="2.4" />
      <circle cx="12" cy="18" r="2.4" />
      <path d="M7.2 7.2 10.6 15.9M16.8 7.2 13.4 15.9M7.4 6h9.2" />
    </>
  ),
  wrench: (
    <>
      <path d="M15.5 3.5a5 5 0 0 0-6.1 6.6L3.6 15.9a2 2 0 0 0 2.8 2.8l5.8-5.8a5 5 0 0 0 6.6-6.1l-3 3-2.4-.6-.6-2.4z" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.5 20 6v6c0 5-3.6 8.4-8 9.5C7.6 20.4 4 17 4 12V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-4.8" />
    </>
  ),
  spark: (
    <>
      <path d="M12 2.5 14.4 9l6.6 2.4-6.6 2.4L12 20.5 9.6 13.8 3 11.4 9.6 9z" />
    </>
  ),
} as const;

function Glyph({ shape }: { shape: keyof typeof GLYPHS }) {
  return (
    <svg className={s.glyph} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {GLYPHS[shape]}
    </svg>
  );
}

export function ProviderHero({
  definitions,
  selected,
  profiles,
  credentials,
  usage,
  limits,
  audit,
  connection,
  detailTab,
  search,
  busy,
  writable,
  mode,
  onSelect,
  onSearch,
  onGetApi,
  onBrowse,
  onInspect,
  onDetailTab,
  onTest,
  onMode,
}: {
  definitions: readonly ProviderDefinition[];
  selected: string;
  profiles: readonly ProviderProfile[];
  credentials: readonly CredentialReference[];
  usage: readonly UsageSnapshot[];
  limits: readonly LimitSnapshot[];
  audit: readonly AuditEvent[];
  connection: string | null;
  detailTab: string;
  search: string;
  busy: boolean;
  writable: boolean;
  mode: 'constellation' | 'catalog';
  onSelect: (definition: ProviderDefinition) => void;
  onSearch: (value: string) => void;
  onGetApi: () => void;
  onBrowse: () => void;
  onInspect: () => void;
  onDetailTab: (tab: string) => void;
  onTest: () => void;
  onMode: (mode: 'constellation' | 'catalog') => void;
}) {
  const hero = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [dossierTab, setDossierTab] = useState<DossierTab>('Overview');

  useEffect(() => {
    const element = hero.current;
    if (!element) return;
    let visible = true;
    const sync = () => { element.dataset.motionActive = String(visible && !document.hidden); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, []);

  const current = definitions.find(definition => definition.id === selected);
  const currentMark = current ? providerMark(current.id) : null;

  const profilesByProvider = useMemo(() => {
    const map = new Map<string, ProviderProfile[]>();
    for (const item of profiles) map.set(item.providerId, [...(map.get(item.providerId) ?? []), item]);
    return map;
  }, [profiles]);

  const ownProfiles = profilesByProvider.get(selected) ?? [];
  const profile = ownProfiles.find(item => item.active) ?? ownProfiles[0];

  const query = search.trim().toLowerCase();

  /** A node is lit when it is the selected provider or it matches the search. */
  const nodeMatches = (definition: ProviderDefinition) => {
    if (!query) return true;
    const own = profilesByProvider.get(definition.id) ?? [];
    const models = own.flatMap(item => item.models);
    return [definition.name, definition.id, definition.transport, ...models.map(model => model.displayName)]
      .some(value => value.toLowerCase().includes(query));
  };

  const nodes = useMemo(() => {
    const ids = [...ORBIT_LEFT, ...ORBIT_RIGHT];
    return ids
      .map(id => definitions.find(definition => definition.id === id))
      .filter((definition): definition is ProviderDefinition => Boolean(definition));
  }, [definitions]);

  const leftNodes = nodes.filter(node => (ORBIT_LEFT as readonly string[]).includes(node.id));
  const rightNodes = nodes.filter(node => (ORBIT_RIGHT as readonly string[]).includes(node.id));

  const connected = definitions.filter(definition => {
    const own = profilesByProvider.get(definition.id) ?? [];
    return own.some(item => item.active && item.enabled && item.connection.auth === 'AUTHENTICATED' && item.connection.discovery === 'DISCOVERY_VERIFIED');
  }).length;
  const routingPolicies = profiles.filter(item => item.routing.automatic).length;
  const totalModels = profiles.reduce((sum, item) => sum + item.models.length, 0);
  const freeModels = profiles.reduce(
    (sum, item) => sum + item.models.filter(model => model.pricing.inputPerMillion === 0 && model.pricing.outputPerMillion === 0).length,
    0,
  );
  const verifiedSources = definitions.filter(definition => Boolean(definition.docsUrl)).length;

  const models = useMemo(() => profile?.models ?? [], [profile]);
  const capabilities = useMemo(() => {
    const set = new Set<string>();
    for (const model of models) {
      if (model.modalities.text) set.add('Chat');
      if (model.modalities.imageInput) set.add('Vision');
      if (model.modalities.audioInput) set.add('Audio');
      if (model.capabilities.tools !== 'UNSUPPORTED' && model.capabilities.tools !== 'UNKNOWN') set.add('Tools');
      if (model.capabilities.structuredOutput !== 'UNSUPPORTED' && model.capabilities.structuredOutput !== 'UNKNOWN') set.add('JSON');
    }
    return [...set];
  }, [models]);

  /**
   * Every profile carries a usage snapshot even when nothing was measured, so
   * only snapshots that hold a real number count as measured. An empty
   * workspace then reads "NOT MEASURED" instead of claiming a measured zero.
   */
  const measuredUsageRows = usage.filter(item => item.inputTokens !== null || item.outputTokens !== null || item.cost !== null);
  const measuredUsage = measuredUsageRows.reduce((sum, item) => sum + (item.inputTokens ?? 0) + (item.outputTokens ?? 0), 0);
  const measuredCostRows = measuredUsageRows.filter(item => item.cost !== null);
  const measuredCost = measuredCostRows.reduce((sum, item) => sum + (item.cost ?? 0), 0);
  const usageWindow = measuredUsageRows.find(item => item.window)?.window ?? null;
  const quota = limits.find(limit => limit.percentRemaining !== null);
  const rotated = credentials
    .map(item => item.updatedAt)
    .sort((left, right) => left.localeCompare(right))
    .at(-1) ?? null;
  const liveTest = profile?.lastLiveTest ?? null;
  const endpoint = profile && 'endpoint' in profile.auth ? profile.auth.endpoint : null;

  /**
   * The reference names what the provider is known for under its title
   * ("GPT, DALL·E, Sora, Embeddings, and more."). The truthful equivalent is
   * the measured model catalogue; with nothing measured yet the accepted
   * authentication sources name the only actionable fact the registry holds.
   */
  const currentSubtitle = models.length
    ? models.slice(0, 4).map(model => model.displayName).join(', ') + (models.length > 4 ? ', and more.' : '.')
    : current
      ? current.authModes.map(mode => AUTH_LABEL[mode]).join(' · ')
      : '';

  const renderNode = (definition: ProviderDefinition) => {
    const own = profilesByProvider.get(definition.id) ?? [];
    const active = own.find(item => item.active) ?? own[0];
    const state = active
      ? active.connection.auth === 'AUTHENTICATED' && active.connection.discovery === 'DISCOVERY_VERIFIED'
        ? 'Connected'
        : active.enabled ? 'Saved · untested' : 'Disabled'
      : 'Not connected';
    const mark = providerMark(definition.id);
    const ownModels = own.flatMap(item => item.models);
    const caption = ownModels.length
      ? ownModels.slice(0, 2).map(model => model.displayName).join(' · ')
      : definition.gateway
        ? `Gateway · ${CLASS_CAPTION[definition.class]}`
        : CLASS_CAPTION[definition.class];
    const connected = state === 'Connected';
    return (
      <button
        key={definition.id}
        type="button"
        className={s.node}
        data-state={connected ? 'connected' : state === 'Not connected' ? 'idle' : 'pending'}
        data-dimmed={nodeMatches(definition) ? undefined : 'true'}
        aria-label={'Select ' + definition.name}
        aria-describedby={`node-note-${definition.id}`}
        aria-pressed={selected === definition.id}
        onClick={() => onSelect(definition)}
      >
        <span className={s.nodeBadge} aria-hidden="true">
          {mark
            ? <Image src={`/providers/${mark}.svg`} alt="" width={30} height={30} className={s.nodeLogo} data-mark={mark} />
            : <span className={s.nodeMonogram} data-initials={initials(definition.name)} />}
        </span>
        <span className={s.nodeBody}>
          <strong>{definition.name}</strong>
          <small data-caption={caption} />
          <span className={s.nodeState} data-state-label={state} aria-hidden="true"><i /></span>
        </span>
        {connected ? <span className={s.nodeCheck} aria-hidden="true" /> : null}
        <span id={`node-note-${definition.id}`} className="visually-hidden">{caption} · {state}</span>
      </button>
    );
  };

  return (
    <section ref={hero} className={s.hero} data-hero="" data-paused={paused} aria-label="Provider Constellation">
      <div className={s.sky} aria-hidden="true" />
      <div className={s.nebula} aria-hidden="true" />
      <div className={s.stars} aria-hidden="true" />
      <div className={s.orbitField} data-orbit-field="" aria-hidden="true" />
      <div className={s.vapor} aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <span key={i} className={s.wisp} style={{ left: `${20 + i * 8}%`, top: `${30 + i * 6}%`, animationDelay: `${i * 700}ms`, width: `${14 + i * 4}px`, height: `${14 + i * 4}px` }} />
        ))}
      </div>

      <button type="button" className={s.motionControl} aria-pressed={paused} onClick={() => setPaused(value => !value)}>
        {paused ? 'Resume orbit' : 'Pause orbit'}
      </button>

      <header className={s.header}>
        <div className={s.headerMain}>
          {/* The reference carries the workspace path above the title. */}
          <p className={s.crumb}>KNOuX / BUILD / Providers</p>
          <div className={s.titleRow}>
            <span className={s.titleMark} aria-hidden="true">
              <svg viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`}>
                {MARK_PATHS.map(({ id, d }) => <path key={id} d={d} />)}
              </svg>
            </span>
            <div>
              <h1>Provider Constellation</h1>
              <p className={s.lede}>Connect, orchestrate, and route AI and compute providers across your workspace.</p>
            </div>
          </div>
        </div>
        <div className={s.headerAside}>
          <div className={s.engineCard}>
            <span className={s.engineGlyph} aria-hidden="true">✣</span>
            <span>
              <strong>Provider Intelligence Engine</strong>
              <small>Smart routing · Unified access · Usage intelligence</small>
            </span>
          </div>
          <ul className={s.chips}>
            <li><Glyph shape="shield" /><span>Verified Sources<small>Official & trusted</small></span><b>{verifiedSources}</b></li>
            <li><Glyph shape="tag" /><span>Free-Tier Offers<small>Explore & compare</small></span><b>{freeModels}</b></li>
            <li><Glyph shape="layers" /><span>Model Catalog<small>Browse & select</small></span><b>{totalModels}</b></li>
            <li><Glyph shape="pulse" /><span>Updates Feed<small>New models & changes</small></span><b>{audit.length}</b></li>
          </ul>
        </div>
      </header>

      <div className={s.controls}>
        <nav className={s.sections} aria-label="Constellation workspace sections">
          {WORKSPACE_SECTIONS.map(section => (
            <button
              key={section.label}
              type="button"
              aria-pressed={detailTab === section.detailTab}
              onClick={() => onDetailTab(section.detailTab)}
            >
              <Glyph shape={section.glyph} />
              {section.label}
            </button>
          ))}
        </nav>
        <div className={s.tools}>
          <div className={s.modeSwitch} role="group" aria-label="Provider view mode">
            <button type="button" aria-pressed={mode === 'constellation'} onClick={() => onMode('constellation')}>Constellation</button>
            <button type="button" aria-pressed={mode === 'catalog'} onClick={() => onMode('catalog')}>Intelligence catalog</button>
          </div>
          <label className={s.searchField}>
            <span className="visually-hidden">Filter the provider constellation</span>
            <span className={s.searchIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.4 15.4 21 21" />
              </svg>
            </span>
            <input
              type="search"
              value={search}
              onChange={event => onSearch(event.target.value)}
              placeholder="Search providers, models, or capabilities…"
            />
          </label>
          <button type="button" className={s.tool} onClick={onBrowse} aria-label="Open the provider catalog">
            <Glyph shape="grid" />
          </button>
          <button type="button" className={s.tool} onClick={() => onDetailTab('Usage')} aria-label="Open measured usage">
            <Glyph shape="chart" />
          </button>
          <button type="button" className={s.tool} onClick={onInspect} aria-label="Add a provider profile">
            <Glyph shape="spark" />
          </button>
        </div>
      </div>

      <div className={s.stage}>
        <div className={s.rail}>
          {leftNodes.map(renderNode)}
        </div>

        <div className={s.coreColumn}>
          <div className={s.core} data-core="">
            <span className={s.coreHalo} aria-hidden="true" />
            <span className={s.coreOrb}>
              <svg viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`} aria-hidden="true">
                {MARK_PATHS.map(({ id, d }) => <path key={id} d={d} />)}
              </svg>
            </span>
            <span className={s.coreLabel}>KNOuX<br />PROVIDERS</span>
          </div>

          {current ? (
            <div className={s.dossier}>
              <header className={s.dossierHead}>
                <span className={s.dossierBadge} aria-hidden="true">
                  {currentMark
                    ? <Image src={`/providers/${currentMark}.svg`} alt="" width={34} height={34} className={s.dossierLogo} data-mark={currentMark} />
                    : <span className={s.nodeMonogram} data-initials={initials(current.name)} />}
                </span>
                <span className={s.dossierIdentity}>
                  <span className={s.dossierTitleRow}>
                    <h2>{current.name}</h2>
                    <span className={s.dossierTags}>
                      <span>{CLASS_LABEL[current.class]}</span>
                      {current.docsUrl ? <span data-tone="verified"><Glyph shape="shield" />Verified source</span> : null}
                    </span>
                  </span>
                  <small>{currentSubtitle}</small>
                </span>
                <span className={s.dossierState} data-state={connection === 'VERIFIED' ? 'connected' : 'idle'}>
                  <i aria-hidden="true" />
                  {connection ?? 'NOT CONFIGURED'}
                </span>
                <button type="button" className={s.dossierGetApi} onClick={onGetApi}>{connection === 'VERIFIED' ? 'API key' : 'Connect'}</button>
              </header>

              <nav className={s.dossierTabs} aria-label="Constellation dossier sections">
                {DOSSIER_TABS.map(tab => (
                  <button key={tab.label} type="button" aria-pressed={dossierTab === tab.label} onClick={() => setDossierTab(tab.label)}>
                    <Glyph shape={tab.glyph} />
                    {tab.label}
                  </button>
                ))}
              </nav>

              <div className={s.dossierBody}>
                {dossierTab === 'Overview' ? (
                  <div className={s.dossierGrid}>
                    <div className={`${s.card} ${s.cardHero}`}>
                      <span className={s.cardArt} aria-hidden="true">
                        <svg viewBox="0 0 220 110" preserveAspectRatio="none" focusable="false">
                          <defs>
                            <linearGradient id="provider-card-wave" x1="0" y1="1" x2="1" y2="0">
                              <stop offset="0" stopColor="#a855f7" stopOpacity="0.25" />
                              <stop offset="0.42" stopColor="#f3e8ff" stopOpacity="1" />
                              <stop offset="1" stopColor="#c084fc" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path d="M0 96 C 54 34, 126 18, 220 46" />
                          <path d="M0 110 C 64 50, 136 32, 220 64" />
                          <path d="M0 82 C 44 18, 116 6, 220 30" />
                        </svg>
                      </span>
                      <h3>Provider details</h3>
                      <dl className={s.facts}>
                        <div><dt>Category</dt><dd>{CLASS_LABEL[current.class]}</dd></div>
                        <div><dt>Endpoint</dt><dd>{endpoint ?? 'NOT REPORTED'}</dd></div>
                        <div><dt>Status</dt><dd data-state={connection === 'VERIFIED' ? 'connected' : 'idle'}>{connection ?? 'NOT CONFIGURED'}</dd></div>
                        <div><dt>Plan</dt><dd>{profile?.auth.mode ?? 'NO PROFILE'}</dd></div>
                        <div><dt>Transport</dt><dd>{current.transport}</dd></div>
                        <div><dt>Profiles</dt><dd>{ownProfiles.length || 'NONE'}</dd></div>
                        <div><dt>Measured models</dt><dd>{models.length || 'NONE'}</dd></div>
                        <div><dt>Last check</dt><dd>{shortDate(profile?.connection.lastSuccessAt ?? profile?.connection.lastTestedAt)}</dd></div>
                      </dl>
                      <p className={s.capabilities}>
                        {capabilities.length
                          ? capabilities.map(item => <span key={item}>{item}</span>)
                          : <span>NO MEASURED CAPABILITY</span>}
                      </p>
                    </div>
                    <div className={s.card}>
                      <h3><Glyph shape="wrench" />Connection & access</h3>
                      <dl className={s.facts}>
                        <div><dt>Credential</dt><dd>{profile?.auth.mode === 'VAULT_SECRET' ? 'Vault secret' : profile?.auth.mode ?? 'NONE'}</dd></div>
                        <div><dt>Stored keys</dt><dd>{credentials.length}</dd></div>
                        <div><dt>Last rotated</dt><dd>{shortDate(rotated)}</dd></div>
                        <div><dt>Auth state</dt><dd>{profile?.connection.auth ?? 'UNTESTED'}</dd></div>
                        <div><dt>Discovery</dt><dd>{profile?.connection.discovery ?? 'UNTESTED'}</dd></div>
                      </dl>
                      {current.docsUrl ? (
                        <a className={s.dossierLink} href={current.docsUrl} target="_blank" rel="noopener noreferrer">
                          Official key dashboard <span aria-hidden="true">↗</span>
                        </a>
                      ) : <p className={s.note}>No official key dashboard is registered for this adapter.</p>}
                      <p className={s.note}>Write-only. Secrets never return to this surface.</p>
                    </div>
                    <div className={s.card}>
                      <h3><Glyph shape="graph" />Routing & fallback</h3>
                      <dl className={s.facts}>
                        <div><dt>Automatic routing</dt><dd>{profile?.routing.automatic ? 'ON' : 'OFF'}</dd></div>
                        <div><dt>Model allowlist</dt><dd>{profile?.routing.modelAllowlist.length ?? 0}</dd></div>
                        <div><dt>Spend ceiling</dt><dd>{profile?.routing.monthlySpendLimit === null || profile?.routing.monthlySpendLimit === undefined ? 'UNSET' : money(profile.routing.monthlySpendLimit)}</dd></div>
                        <div><dt>Fallback chain</dt><dd>Router V2</dd></div>
                      </dl>
                      <button type="button" className={s.dossierLink} onClick={() => onDetailTab('Routing')}>Edit routing policy</button>
                    </div>
                  </div>
                ) : null}

                {dossierTab === 'Models' ? (
                  <div className={s.card}>
                    <h3>Measured catalog</h3>
                    {models.length ? (
                      <ul className={s.rows}>
                        {models.slice(0, 8).map(model => (
                          <li key={model.modelId}>
                            <span><strong>{model.displayName}</strong><small>{model.modelId}</small></span>
                            <span className={s.rowMeta}>{model.source} · ctx {model.contextWindow ?? UNKNOWN}</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className={s.note}>No measured model for this provider. Test the connection to discover its catalog.</p>}
                    <button type="button" className={s.dossierLink} onClick={() => onDetailTab('Models')}>Open the full model catalog</button>
                  </div>
                ) : null}

                {dossierTab === 'Routing' ? (
                  <div className={s.card}>
                    <h3>Routing policy</h3>
                    <dl className={s.facts}>
                      <div><dt>Mode</dt><dd>{profile?.routing.automatic ? 'AUTOMATIC' : 'MANUAL'}</dd></div>
                      <div><dt>Eligible models</dt><dd>{models.filter(model => model.modalities.text).length}</dd></div>
                      <div><dt>Allowlist</dt><dd>{profile?.routing.modelAllowlist.join(', ') || 'ALL DISCOVERED'}</dd></div>
                      <div><dt>Disabled</dt><dd>{profile && !profile.enabled ? 'PROVIDER DISABLED' : 'NO'}</dd></div>
                    </dl>
                    <button type="button" className={s.dossierLink} onClick={() => onDetailTab('Routing')}>Manage routing</button>
                  </div>
                ) : null}

                {dossierTab === 'Keys' ? (
                  <div className={s.card}>
                    <h3>Credential metadata</h3>
                    {credentials.length ? (
                      <ul className={s.rows}>
                        {credentials.map(item => (
                          <li key={item.id}>
                            <span><strong>{item.name}</strong><small>revision {item.revision}</small></span>
                            <span className={s.rowMeta}>{item.configured ? 'CONFIGURED' : 'REVOKED'} · verified {shortDate(item.lastVerifiedAt)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className={s.note}>No credential is bound to this provider yet.</p>}
                    <p className={s.note}>Secret material never reaches this surface. Only metadata is listed.</p>
                    <button type="button" className={s.dossierLink} onClick={() => onDetailTab('Credentials')}>Manage write-only keys</button>
                  </div>
                ) : null}

                {dossierTab === 'Limits' ? (
                  <div className={s.card}>
                    <h3>Limits & quota</h3>
                    {limits.length ? (
                      <ul className={s.rows}>
                        {limits.map(limit => (
                          <li key={limit.limitType}>
                            <span><strong>{limit.limitType}</strong><small>{limit.source}</small></span>
                            <span className={s.rowMeta}>{limit.percentRemaining === null ? UNKNOWN : `${limit.percentRemaining}% left`}</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className={s.note}>No provider-reported limit has been measured for this profile.</p>}
                    <button type="button" className={s.dossierLink} onClick={() => onDetailTab('Usage')}>Open measured usage</button>
                  </div>
                ) : null}

                {dossierTab === 'Pricing' ? (
                  <div className={s.card}>
                    <h3>Reported pricing</h3>
                    {models.length ? (
                      <ul className={s.rows}>
                        {models.slice(0, 8).map(model => (
                          <li key={model.modelId}>
                            <span><strong>{model.displayName}</strong><small>{model.pricing.currency}</small></span>
                            <span className={s.rowMeta}>
                              {model.pricing.inputPerMillion === null ? UNKNOWN : `$${model.pricing.inputPerMillion} in`} · {model.pricing.outputPerMillion === null ? UNKNOWN : `$${model.pricing.outputPerMillion} out`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className={s.note}>No price is reported for this provider yet.</p>}
                  </div>
                ) : null}

                {dossierTab === 'Logs' ? (
                  <div className={s.card}>
                    <h3>Audit trail</h3>
                    {audit.length ? (
                      <ul className={s.rows}>
                        {audit.slice(0, 8).map(event => (
                          <li key={event.id}>
                            <span><strong>{event.event}</strong><small>{shortDate(event.createdAt)}</small></span>
                            <span className={s.rowMeta}>{event.credentialId ? 'CREDENTIAL' : 'PROFILE'}</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className={s.note}>No audit event has been recorded for this provider.</p>}
                    <p className={s.note}>Live generation evidence: {liveTest ? `${liveTest.requestedModel} · ${liveTest.costBasis}` : 'UNTESTED'}.</p>
                  </div>
                ) : null}
              </div>

              <div className={s.dossierStats}>
                <div>
                  <small><Glyph shape="layers" />Usage</small>
                  <strong>{measuredUsageRows.length ? count(measuredUsage) : UNKNOWN}</strong>
                  <span>{measuredUsageRows.length ? `${usageWindow ?? 'MEASURED WINDOW'} · tokens` : 'NO USAGE MEASURED'}</span>
                </div>
                <div>
                  <small><Glyph shape="tag" />Estimated cost</small>
                  <strong>{measuredCostRows.length ? money(measuredCost) : UNKNOWN}</strong>
                  <span>{measuredCostRows.length ? [...new Set(measuredCostRows.map(item => item.source))].join(' · ') : 'NO USAGE MEASURED'}</span>
                </div>
                <div>
                  <small><Glyph shape="chart" />Limits & quotas</small>
                  <strong>{quota?.percentRemaining === null || quota?.percentRemaining === undefined ? UNKNOWN : `${quota.percentRemaining}%`}</strong>
                  <span>{quota?.limitType ?? 'NO LIMIT MEASURED'}</span>
                  {quota?.percentRemaining === null || quota?.percentRemaining === undefined ? null : (
                    <i className={s.meter} aria-hidden="true"><i style={{ inlineSize: `${Math.max(0, Math.min(100, quota.percentRemaining))}%` }} /></i>
                  )}
                </div>
              </div>

              <div className={s.dossierActions}>
                {profile
                  ? <button type="button" onClick={onTest} disabled={!writable || busy}><Glyph shape="play" />Test Connection</button>
                  : <button type="button" onClick={onGetApi} disabled={!writable || busy}><Glyph shape="key" />Connect provider</button>}
                <button type="button" onClick={() => onDetailTab('Models')}><Glyph shape="cube" />Choose model</button>
                <button type="button" onClick={onInspect}><Glyph shape="layers" />Use in Project</button>
                <button type="button" onClick={onBrowse}><Glyph shape="grid" />View Model Catalog</button>
                <button type="button" onClick={() => onDetailTab('Routing')}><Glyph shape="graph" />Edit Routing</button>
              </div>
            </div>
          ) : (
            <div className={s.dossierEmpty}>
              <h2>Select a provider</h2>
              <p>Choose any node in the constellation to read its measured connection, catalog and routing facts.</p>
            </div>
          )}
        </div>

        <div className={s.rail}>
          {rightNodes.map(renderNode)}
          <button type="button" className={s.more} onClick={onBrowse}>
            More providers
            <small>And {Math.max(0, definitions.length - nodes.length)} more in the catalog</small>
          </button>
        </div>
      </div>

      <footer className={s.engineRail}>
        <span className={s.engineRailTitle}>
          <strong>Provider Intelligence Engine</strong>
          <small>Discover, connect, route and manage AI & compute providers.</small>
        </span>
        <span className={s.engineStat}><i aria-hidden="true" data-tone="ok" />{connected} Connected<small>Ready for use</small></span>
        <span className={s.engineStat}><i aria-hidden="true" data-tone="idle" />{Math.max(0, definitions.length - connected)} Not Connected<small>Setup required</small></span>
        <span className={s.engineStat}><i aria-hidden="true" data-tone="route" />{routingPolicies} Routing Policies<small>Smart routing active</small></span>
        <span className={s.engineStat}><i aria-hidden="true" data-tone="route" />{totalModels} Models<small>Measured catalog</small></span>
        <span className={s.engineStat}><i aria-hidden="true" data-tone="ok" />{definitions.length} Total Providers<small>In your workspace</small></span>
      </footer>
    </section>
  );
}
