'use client';

import { useMemo, useState } from 'react';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';
import { AgentCard } from '../shared/cards';
import { MgIcon } from '../shared/icons';

export type AgentCardData = {
  slug: string;
  displayName: string;
  role: string;
  roleLabel: string;
  status: string;
  summary: string;
  capabilities: string[];
  permissionLevel: string;
  providerRequired: boolean;
  version: string;
  art: MarketAsset | null;
};

export type AgentRoleOption = { readonly id: string; readonly label: string; readonly count: number };

export type AgentDirectoryProps = {
  readonly agents: readonly AgentCardData[];
  readonly roles: readonly AgentRoleOption[];
};

export function AgentDirectory({ agents, roles }: AgentDirectoryProps) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return agents.filter((agent) => {
      if (role !== 'all' && agent.role !== role) return false;
      if (!needle) return true;
      return [agent.displayName, agent.roleLabel, agent.summary, ...agent.capabilities].join(' ').toLowerCase().includes(needle);
    });
  }, [agents, query, role]);

  return (
    <div className={styles.route} style={{ gap: '12px' }}>
      <div className={styles.catalogToolbar}>
        <label className={styles.searchField}>
          <MgIcon name="search" size={16} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search agents — role, capability, mission"
            aria-label="Search agents"
          />
        </label>
      </div>

      <fieldset className={styles.chips} style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className={styles.visuallyHidden}>Filter by role</legend>
        <button type="button" className={styles.chip} aria-pressed={role === 'all'} onClick={() => setRole('all')}>
          All roles · {agents.length}
        </button>
        {roles.map((entry) => (
          <button key={entry.id} type="button" className={styles.chip} aria-pressed={role === entry.id} onClick={() => setRole(entry.id)}>
            {entry.label} · {entry.count}
          </button>
        ))}
      </fieldset>

      <p className={styles.resultLine} aria-live="polite">
        <b>{visible.length}</b> of {agents.length} registered agents
      </p>

      {visible.length ? (
        <div className={styles.grid}>
          {visible.map((agent) => (
            <AgentCard
              key={agent.slug}
              slug={agent.slug}
              displayName={agent.displayName}
              roleLabel={agent.roleLabel}
              version={agent.version}
              summary={agent.summary}
              capabilities={agent.capabilities}
              providerRequired={agent.providerRequired}
              art={agent.art}
            />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <MgIcon name="bot" size={26} />
          <strong>No agent matches this filter</strong>
          <p>The directory holds {agents.length} registered agents. Clear the search or choose another role.</p>
          <button type="button" className={`${styles.button} ${styles.buttonGhost}`} onClick={() => { setQuery(''); setRole('all'); }}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}