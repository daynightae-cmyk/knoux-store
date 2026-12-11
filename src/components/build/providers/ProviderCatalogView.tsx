'use client';

import { useMemo, useState } from 'react';
import type { CatalogEntry } from '@/lib/ai/provider-catalog/types';
import type { StageApi } from './ProviderStage';
import {
  CATEGORY_LABEL,
  DISCOVERY_LABEL,
  EMPTY_FILTERS,
  HOSTING_LABEL,
  INTEGRATION_LABEL,
  UNKNOWN,
  type CatalogFilters,
} from './provider-stage-types';
import s from './provider-stage.module.css';

/**
 * Provider Catalog — the full-screen "Add Provider" experience.
 *
 * The catalog is the complete KNOUX provider catalog assembled from documented
 * and verified sources: the canonical runtime registry, the vendor definitions
 * that are prepared but not registered, and the curated manifest. It never
 * claims to be every AI provider in existence, and a name in a JSON file is
 * never presented as a working connection.
 */
export function ProviderCatalogView({ api, notices }: Readonly<{ api: StageApi; notices?: React.ReactNode }>) {
  const [filters, setFilters] = useState<CatalogFilters>(EMPTY_FILTERS);
  const profiles = useMemo(() => api.snapshot?.profiles ?? [], [api.snapshot]);

  const setupState = (entry: CatalogEntry): 'CONFIGURED' | 'NOT_CONFIGURED' => {
    const own = profiles.filter(item => item.providerId === entry.id);
    return own.some(item => item.connection.configuration === 'CONFIGURED') ? 'CONFIGURED' : 'NOT_CONFIGURED';
  };

  const providerTypes = useMemo(
    () => [...new Set(api.catalog.map(entry => entry.providerType))].sort((a, b) => a.localeCompare(b, 'en')),
    [api.catalog],
  );

  const entries = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    const setupOf = (entry: CatalogEntry): 'CONFIGURED' | 'NOT_CONFIGURED' => {
      const own = profiles.filter(item => item.providerId === entry.id);
      return own.some(item => item.connection.configuration === 'CONFIGURED') ? 'CONFIGURED' : 'NOT_CONFIGURED';
    };
    return api.catalog.filter(entry => {
      if (query) {
        const haystack = [entry.name, entry.id, entry.providerType, entry.description, ...entry.envVars]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (filters.category !== 'ALL' && entry.category !== filters.category) return false;
      if (filters.hosting !== 'ALL' && entry.hosting !== filters.hosting) return false;
      if (filters.integration !== 'ALL' && entry.integrationState !== filters.integration) return false;
      if (filters.discovery !== 'ALL' && entry.discoveryStrategy !== filters.discovery) return false;
      if (filters.setup !== 'ALL' && setupOf(entry) !== filters.setup) return false;
      if (filters.providerType !== 'ALL' && entry.providerType !== filters.providerType) return false;
      return true;
    });
  }, [api.catalog, filters, profiles]);

  const set = <K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) =>
    setFilters(current => ({ ...current, [key]: value }));

  return (
    <section className={s.catalog} aria-label="Provider catalog">
      <header className={s.catalogHead}>
        <div>
          <p className={s.crumb}>KNOuX / BUILD / Providers / Catalog</p>
          <h1>Provider Catalog</h1>
          <p className={s.lede}>
            The complete KNOUX provider catalog assembled from the canonical runtime registry, prepared vendor definitions and curated documentation.
          </p>
          {notices}
        </div>
        <div className={s.catalogHeadActions}>
          <span className={s.catalogCount}>{entries.length} of {api.catalog.length}</span>
          <button type="button" onClick={api.openStage}>Back to stage</button>
        </div>
      </header>

      <div className={s.catalogControls}>
        <label className={s.field}>
          <span>Search</span>
          <input
            type="search"
            value={filters.query}
            placeholder="Search provider, id or variable…"
            onChange={event => set('query', event.target.value)}
          />
        </label>
        <label className={s.field}>
          <span>Category</span>
          <select value={filters.category} onChange={event => set('category', event.target.value as CatalogFilters['category'])}>
            <option value="ALL">All categories</option>
            {(Object.keys(CATEGORY_LABEL) as CatalogEntry['category'][]).map(value => (
              <option key={value} value={value}>{CATEGORY_LABEL[value]}</option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          <span>Provider type</span>
          <select value={filters.providerType} onChange={event => set('providerType', event.target.value)}>
            <option value="ALL">All types</option>
            {providerTypes.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label className={s.field}>
          <span>Hosting</span>
          <select value={filters.hosting} onChange={event => set('hosting', event.target.value as CatalogFilters['hosting'])}>
            <option value="ALL">All environments</option>
            {(Object.keys(HOSTING_LABEL) as CatalogEntry['hosting'][]).map(value => (
              <option key={value} value={value}>{HOSTING_LABEL[value]}</option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          <span>Setup state</span>
          <select value={filters.setup} onChange={event => set('setup', event.target.value as CatalogFilters['setup'])}>
            <option value="ALL">Any setup state</option>
            <option value="CONFIGURED">Configured</option>
            <option value="NOT_CONFIGURED">Not configured</option>
          </select>
        </label>
        <label className={s.field}>
          <span>Integration state</span>
          <select value={filters.integration} onChange={event => set('integration', event.target.value as CatalogFilters['integration'])}>
            <option value="ALL">Any integration state</option>
            {(Object.keys(INTEGRATION_LABEL) as CatalogEntry['integrationState'][]).map(value => (
              <option key={value} value={value}>{INTEGRATION_LABEL[value]}</option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          <span>Model discovery</span>
          <select value={filters.discovery} onChange={event => set('discovery', event.target.value as CatalogFilters['discovery'])}>
            <option value="ALL">Any discovery</option>
            {(Object.keys(DISCOVERY_LABEL) as CatalogEntry['discoveryStrategy'][]).map(value => (
              <option key={value} value={value}>{DISCOVERY_LABEL[value]}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => setFilters(EMPTY_FILTERS)}>Reset filters</button>
      </div>

      <nav className={s.catalogList} aria-label="Provider catalog">
        {entries.map(entry => {
          const setup = setupState(entry);
          return (
            <button
              key={entry.id}
              type="button"
              className={s.catalogCard}
              data-state={entry.integrationState}
              onClick={() => api.openProfile(entry.id)}
            >
              <span className="visually-hidden">Open </span>
              <span className={s.catalogCardHead}>
                <strong>{entry.name}</strong>
                <span className={s.integration} data-state={entry.integrationState}>{INTEGRATION_LABEL[entry.integrationState]}</span>
              </span>
              <small>{entry.providerType} · {HOSTING_LABEL[entry.hosting]}</small>
              <span className={s.catalogCardMeta}>
                <em>{DISCOVERY_LABEL[entry.discoveryStrategy]}</em>
                <em>{setup === 'CONFIGURED' ? 'Configured' : 'Not configured'}</em>
                <em>{entry.staticModelCount ? `${entry.staticModelCount} published models` : 'No published catalog'}</em>
                <em>{entry.verifiedAt ? `Verified ${entry.verifiedAt}` : 'Unverified'}</em>
              </span>
              <span className={s.catalogCardEnv}>{entry.envVars.length ? entry.envVars.join(' · ') : UNKNOWN}</span>
            </button>
          );
        })}
        {!entries.length ? (
          <p className={s.empty}>No catalog entry matches these filters. Reset the filters to see the complete catalog.</p>
        ) : null}
      </nav>

      {(api.snapshot?.agents ?? []).length ? (
        <section className={s.agentsGroup} aria-label="Coding agents from the trusted bridge">
          <h2>Coding agents</h2>
          <small>Detected by the trusted local bridge · detection is not authentication or execution</small>
          {(api.snapshot?.agents ?? []).map(agent => (
            <button key={agent.id} type="button" onClick={() => api.openProfile(agent.id)}>
              <span className="visually-hidden">Open </span>{agent.name} · {agent.state}
            </button>
          ))}
        </section>
      ) : null}
    </section>
  );
}
