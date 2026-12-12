'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';
import { Artwork, monogram } from '../shared/artwork';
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

export function AgentDirectory({ agents, roles }: { agents: AgentCardData[]; roles: { id: string; label: string; count: number }[] }) {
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

      <div className={styles.chips} role="group" aria-label="Filter by role">
        <button type="button" className={styles.chip} aria-pressed={role === 'all'} onClick={() => setRole('all')}>
          All roles · {agents.length}
        </button>
        {roles.map((entry) => (
          <button key={entry.id} type="button" className={styles.chip} aria-pressed={role === entry.id} onClick={() => setRole(entry.id)}>
            {entry.label} · {entry.count}
          </button>
        ))}
      </div>

      <p className={styles.resultLine} aria-live="polite">
        <b>{visible.length}</b> of {agents.length} registered agents
      </p>

      {visible.length ? (
        <div className={styles.grid}>
          {visible.map((agent) => (
            <article key={agent.slug} className={`${styles.card} ${styles.agentCard}`}>
              <div className={`${styles.cardArt} ${styles.agentArt}`}>
                <Artwork asset={agent.art} monogram={monogram(agent.displayName)} label={agent.roleLabel} icon="bot" />
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  <span className={styles.agentRole}>{agent.roleLabel}</span>
                  <span className={styles.tag}>v{agent.version}</span>
                </div>
                <h3 className={styles.cardTitle}>{agent.displayName}</h3>
                <p className={styles.cardText}>{agent.summary}</p>
                <div className={styles.tags}>
                  {agent.capabilities.slice(0, 3).map((capability) => (
                    <span key={capability} className={styles.tag}>{capability.replaceAll('_', ' ')}</span>
                  ))}
                  {agent.capabilities.length > 3 ? <span className={styles.tag}>+{agent.capabilities.length - 3}</span> : null}
                </div>
                <div className={styles.cardFoot}>
                  <span className={styles.cardMeta}>{agent.providerRequired ? 'Provider required' : 'No provider'}</span>
                  <Link className={styles.cardLink} href={`/build/agents/${agent.slug}`}>
                    Profile <MgIcon name="arrow" size={13} />
                  </Link>
                </div>
              </div>
            </article>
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