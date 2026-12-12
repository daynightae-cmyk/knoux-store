import type { Metadata } from 'next';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog } from '@/lib/market-agents/catalog';

export const metadata: Metadata = {
  title: 'KNOUX Agents — agent studio',
  description: 'The orchestration overview: registered agents, executable DAG workflows, approval gates and handoff contracts.',
};

export default function AgentStudioPage() {
  const gates = catalog.agents.filter((agent) => agent.approvalPolicy?.required).length;
  const handoffs = catalog.agents.reduce((total, agent) => total + agent.handoffContracts.length, 0);
  const nodes = catalog.workflows.reduce((total, workflow) => total + workflow.nodeCount, 0);
  const tools = new Set(catalog.agents.flatMap((agent) => agent.toolAllowlist.map((tool) => tool.toolId))).size;

  return (
    <div className={styles.route}>
      <SectionMasthead area="agents" active="studio" />

      <section className={styles.sectionHead}>
        <div>
          <h1><MgIcon name="network" size={18} /> Agent Studio</h1>
          <p>Discover. Configure. Collaborate. Automate. The studio reads the registry&apos;s real graphs and policies; execution itself needs an orchestration runtime this deployment does not connect.</p>
        </div>
        <Link href="/build/agents">Directory <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.statRow}>
        <div className={styles.statCard}><i><MgIcon name="bot" size={17} /></i><span><b>{catalog.agents.length}</b><span>Registered agents</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="workflow" size={17} /></i><span><b>{catalog.workflows.length}</b><span>DAG workflows</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="branch" size={17} /></i><span><b>{nodes}</b><span>Workflow nodes</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="key" size={17} /></i><span><b>{gates}</b><span>Approval gates</span></span></div>
      </div>

      <div className={styles.columns}>
        <div style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }}>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="workflow" size={16} /><h3>Workflows</h3><small>{catalog.workflows.length}</small></div>
            <div className={styles.slotTable}>
              {catalog.workflows.map((workflow) => (
                <div key={workflow.slug} className={styles.slotRow}>
                  <strong>{workflow.name}</strong>
                  <span>{workflow.description}</span>
                  <em>{workflow.nodeCount} nodes</em>
                </div>
              ))}
            </div>
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/agents/workflows">
              <MgIcon name="branch" size={13} /> Open workflow graphs
            </Link>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="shield" size={16} /><h3>Policies declared by the registry</h3></div>
            <div className={styles.specList}>
              <div><dt>Approval gates</dt><dd>{gates} agents require an approver before they execute</dd></div>
              <div><dt>Handoff contracts</dt><dd>{handoffs} typed handoffs between agents</dd></div>
              <div><dt>Tool allowlist</dt><dd>{tools} distinct tools declared across the roster</dd></div>
              <div><dt>Budgets</dt><dd>{catalog.agents.filter((agent) => agent.budgetPolicy?.maxCostUsdPerRun).length} agents declare a per-run cost ceiling</dd></div>
            </div>
          </section>
        </div>

        <aside style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }}>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="settings" size={16} /><h3>Agent studio</h3></div>
            <ol className={styles.steps}>
              <li>Choose a registered agent — its mission and capabilities are already declared.</li>
              <li>Read the provider requirement: categories, capabilities and context window.</li>
              <li>Review the approval policy and the tool allowlist before any run.</li>
              <li>Test &amp; deploy requires the orchestration runtime; it is not connected here.</li>
            </ol>
            <button type="button" className={`${styles.button} ${styles.smallButton}`} disabled title="No orchestration runtime is connected, so agent creation cannot run.">
              <MgIcon name="bot" size={13} /> Create agent
            </button>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="plug" size={16} /><h3>Provider surface</h3></div>
            <div className={styles.specList}>
              <div><dt>Categories</dt><dd>{[...new Set(catalog.agents.flatMap((agent) => agent.providerRequirements?.categories ?? []))].join(' · ') || 'None declared'}</dd></div>
              <div><dt>Capabilities</dt><dd>{[...new Set(catalog.agents.flatMap((agent) => agent.providerRequirements?.capabilities ?? []))].join(' · ') || 'None declared'}</dd></div>
              <div><dt>Local runtime</dt><dd>{catalog.agents.some((agent) => agent.providerRequirements?.localRuntimeOk) ? 'Accepted by at least one agent' : 'Not accepted by the roster'}</dd></div>
            </div>
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/providers"><MgIcon name="cable" size={13} /> Open Providers</Link>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="history" size={16} /><h3>Recent activity</h3></div>
            <div className={styles.empty} style={{ padding: '20px 14px' }}>
              <MgIcon name="history" size={22} />
              <strong>No runs recorded</strong>
              <p>Run history is written by the execution engine. Nothing has executed in this deployment, so the list is genuinely empty.</p>
            </div>
          </section>
        </aside>
      </div>

      <section className={styles.promo} style={{ minHeight: 118 }}>
        <strong>Unlock the full roster</strong>
        <p>{catalog.workflows.length} executable DAGs are registered, from idea-to-product to full production delivery with security and test gates.</p>
        <Link className={`${styles.button} ${styles.smallButton}`} href="/build/agents/workflows">Explore agent teams <MgIcon name="arrow" size={12} /></Link>
      </section>
    </div>
  );
}