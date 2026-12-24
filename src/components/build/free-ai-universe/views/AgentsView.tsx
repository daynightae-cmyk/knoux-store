'use client';

import Link from 'next/link';
import styles from '../free-ai-universe.module.css';
import { Breadcrumb, OrbitMark, Sparkline, StatTile } from './shared';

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

/**
 * Owner gate for Coding Agents. The inventory is owner-scoped through
 * Provider OS, so a signed-out or unreadable provider OS is an honest
 * gate — never an empty list and never invented zero counts.
 */
function AgentGate({ signedOut, onOpenConnection }: Readonly<{ signedOut?: boolean; onOpenConnection?: () => void }>) {
  return <div className={styles.stack}>
    <header className={styles.viewHeader}>
      <div>
        <Breadcrumb trail={['Free AI Universe', 'Coding Agents']} />
        <h1 className={styles.viewTitle}>KNOUX <span>Coding Agents</span></h1>
        <p className={styles.viewSubtitle}>Build, deploy and automate with the agent runtimes actually measured on this host. The inventory is owner-scoped, so nothing is listed until Provider OS answers for your session.</p>
      </div>
      <div className={styles.agentGateFacts}>
        <span><b>Owner-scoped</b> inventory</span>
        <span><b>Host-measured</b> detection</span>
        <span><b>No invented</b> agents</span>
      </div>
    </header>
    <section className={styles.agentGate} aria-live="polite">
      <div className={styles.agentGateMark} aria-hidden="true"><OrbitMark size={84} /></div>
      <div className={styles.agentGateBody}>
        <p className={styles.sectionLabel}>{signedOut ? 'Authentication required' : 'Inventory unavailable'}</p>
        <h2>{signedOut ? 'Sign in to read your agent inventory' : 'The agent inventory is not readable yet'}</h2>
        <p className={styles.detailNote}>
          {signedOut
            ? 'Coding agents are owner-scoped through Provider OS. Without a signed-in owner session the inventory is refused (AUTH_REQUIRED) — a refusal is not an empty list.'
            : 'The Provider OS returned no readable inventory for this viewer. Signed-out viewers are refused and an unreachable service is not an empty list, so nothing is shown or counted here.'}
        </p>
        <ul className={styles.agentGateList}>
          <li><strong>Measured runtimes</strong><span>Local CLIs are detected on this host, never assumed.</span></li>
          <li><strong>Executable flags</strong><span>Shown as executable only with a trusted adapter and permission path.</span></li>
          <li><strong>Bindings &amp; templates</strong><span>MCP servers, plugins, skills and starter templates appear once measured.</span></li>
        </ul>
        <div className={styles.agentGateActions}>
          <Link className={styles.primaryAction} href="/login?next=%2Fbuild%2Ffree-ai-universe">Sign in to Provider OS</Link>
          {onOpenConnection ? <button type="button" className={styles.cardAction} onClick={onOpenConnection}>Open the connection desk</button> : null}
        </div>
      </div>
    </section>
  </div>;
}

export function AgentsView({ providerOs, onOpenConnection }: Readonly<{ providerOs: AgentsSnapshot; onOpenConnection?: () => void }>) {
  if (!providerOs) return <AgentGate onOpenConnection={onOpenConnection} />;
  if (providerOs.persistence === 'AUTH_REQUIRED') return <AgentGate signedOut onOpenConnection={onOpenConnection} />;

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
