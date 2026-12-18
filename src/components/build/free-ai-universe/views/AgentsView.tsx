'use client';

import Link from 'next/link';
import styles from '../free-ai-universe.module.css';
import { Breadcrumb, Sparkline, StatTile } from './shared';

type Agent = { id: string; name: string; detected: boolean; executable: boolean; state: string; version: string | null; capabilities?: Array<{ id: string; allowed: string; currentlyAvailable: boolean }> };
type Binding = { id: string; name: string; kind: string; state: string };
export type AgentsSnapshot = {
  persistence: 'AVAILABLE' | 'CONFIG_REQUIRED' | 'AUTH_REQUIRED' | 'BLOCKED';
  blocker?: string;
  agents?: Agent[];
  inventory?: Binding[];
  profiles?: Array<{ providerId: string; active: boolean; connection: { health: string } }>;
} | null;

const TEMPLATES = ['General purpose', 'Coding assistant', 'Research agent', 'Automation agent'];
const TOOL_OPTIONS = ['Web search', 'File operations', 'Code execution', 'Data analysis', 'API access', 'Git integration'];

export function AgentsView({ providerOs }: Readonly<{ providerOs: AgentsSnapshot }>) {
  if (!providerOs) return <output className={styles.state}>Agent inventory unavailable.</output>;
  if (providerOs.persistence === 'AUTH_REQUIRED') return <div className={styles.stack}><header className={styles.viewHeader}><div><Breadcrumb trail={['Free AI Universe', 'Coding Agents']} /><h1 className={styles.viewTitle}>KNOUX <span>Coding Agents</span></h1></div></header><div className={styles.state} aria-live="polite"><div><strong>Sign-in required</strong><p>Agent inventory is owner-scoped. Authenticate to view measured local agents.</p><Link className={styles.primaryAction} href="/login?next=%2Fbuild%2Ffree-ai-universe">Sign in →</Link></div></div></div>;

  const agents = providerOs.agents ?? [];
  const inventory = providerOs.inventory ?? [];
  const detected = agents.filter((agent) => agent.detected).length;
  const executable = agents.filter((agent) => agent.executable).length;

  return <div className={styles.stack}>
    <header className={styles.viewHeader}>
      <div>
        <Breadcrumb trail={['Free AI Universe', 'Coding Agents']} />
        <h1 className={styles.viewTitle}>KNOUX <span>Coding Agents</span></h1>
        <p className={styles.viewSubtitle}>Build · Deploy · Automate with the agents actually measured on this host.</p>
      </div>
      <div className={styles.statRowCompact}>
        <StatTile label="Agents detected" value={detected} accent />
        <StatTile label="Executable" value={executable} />
        <StatTile label="Bindings" value={inventory.length} />
      </div>
    </header>

    <nav className={styles.detailTabs} aria-label="Agent sections">
      {['Agent builder', 'Templates', 'My agents', 'Marketplace', 'Execution history', 'Automations'].map((label, index) => <span key={label} className={index === 0 ? styles.detailTabActive : styles.detailTab}>{label}</span>)}
    </nav>

    <div className={styles.agentsGrid}>
      <section className={styles.card} aria-labelledby="create-agent">
        <header className={styles.cardHead}><div><p>Templates</p><h2 id="create-agent">Create your agent</h2></div></header>
        <p className={styles.detailNote}>Describe what you want to achieve.</p>
        <textarea className={styles.agentTextarea} disabled placeholder="Agent creation is disabled until an executor is connected." aria-label="Agent goal" />
        <div className={styles.pillList}>{TEMPLATES.map((template) => <span key={template} className={styles.filterPill}>{template}</span>)}</div>
        <p className={styles.sectionLabel}>Tools</p>
        <div className={styles.toggleList}>{TOOL_OPTIONS.map((tool) => <label key={tool} className={styles.checkRow}><input type="checkbox" disabled />{tool}</label>)}</div>
        <button type="button" className={styles.primaryAction} disabled>Create agent</button>
      </section>

      <section className={styles.card} aria-labelledby="agent-workspace">
        <header className={styles.cardHead}><div><p>Measured runtime</p><h2 id="agent-workspace">Agent workspace</h2></div><span>{agents.length} agent runtimes</span></header>
        <ol className={styles.pipeline}>{['Ask', 'Plan', 'Build', 'Debug'].map((step, index) => <li key={step} data-state={index === 0 && detected > 0 ? 'ready' : 'idle'}><span>{index + 1}</span>{step}</li>)}</ol>
        <ul className={styles.agentList}>
          {agents.length === 0 ? <div className={styles.empty}>No agent runtime was measured on this host. Install a supported CLI to appear here.</div> : agents.map((agent) => <li key={agent.id}><div><strong>{agent.name}</strong><small>{agent.version ?? 'version unknown'} · {agent.state}</small></div><dl className={styles.factList}><dt>Detected</dt><dd>{agent.detected ? 'Yes' : 'No'}</dd><dt>Executable</dt><dd>{agent.executable ? 'Yes' : 'No'}</dd></dl></li>)}
        </ul>
        <div className={styles.logPanel}><p className={styles.sectionLabel}>Execution log</p><p className={styles.detailNote}>No execution has run. Logs are shown only from real runs.</p></div>
      </section>

      <div className={styles.railColumn}>
        <section className={styles.card} aria-labelledby="agent-performance">
          <header className={styles.cardHead}><div><p>Measured</p><h2 id="agent-performance">Performance</h2></div></header>
          <Sparkline points={[]} label="Agent success rate" />
        </section>
        <section className={styles.card} aria-labelledby="active-agents">
          <header className={styles.cardHead}><div><p>Inventory</p><h2 id="active-agents">Active agents</h2></div></header>
          {agents.length === 0 ? <div className={styles.empty}>No active agent.</div> : <ul className={styles.agentList}>{agents.map((agent) => <li key={agent.id}><div><strong>{agent.name}</strong><small>{agent.state}</small></div><span className={styles.dotOff} aria-hidden="true" /></li>)}</ul>}
        </section>
        <section className={styles.card} aria-labelledby="bindings">
          <header className={styles.cardHead}><div><p>Bindings</p><h2 id="bindings">MCP · plugins · skills</h2></div></header>
          {inventory.length === 0 ? <div className={styles.empty}>No binding measured.</div> : <ul className={styles.agentList}>{inventory.map((item) => <li key={item.id}><div><strong>{item.name}</strong><small>{item.kind} · {item.state}</small></div></li>)}</ul>}
        </section>
        <section className={styles.card} aria-labelledby="agent-templates">
          <header className={styles.cardHead}><div><p>Starters</p><h2 id="agent-templates">Agent templates</h2></div></header>
          <ul className={styles.agentList}>{TEMPLATES.map((template) => <li key={template}><div><strong>{template}</strong><small>Template · requires a connected executor</small></div><button type="button" className={styles.cardAction} disabled>Use</button></li>)}</ul>
        </section>
      </div>
    </div>
    <p className={styles.detailNote}>Permissions default to deny. An agent is never shown as executable unless a trusted adapter and permission path exist.</p>
  </div>;
}
