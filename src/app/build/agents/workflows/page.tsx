import type { Metadata } from 'next';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog } from '@/lib/market-agents/catalog';
import type { WorkflowView } from '@/lib/market-agents/types';

export const metadata: Metadata = {
  title: 'KNOUX Agents — workflow graphs',
  description: 'The eight registered DAG workflows, their stages, dependencies and approval gates, rendered from the registry.',
};

/** Levels are derived from `dependsOn`; a node whose parents are all placed on
 * earlier levels joins the next one. The registry is validated acyclic, but the
 * loop is still bounded so a malformed edge can never spin. */
function levels(workflow: WorkflowView): WorkflowView['graph']['nodes'][] {
  const placed = new Map<string, number>();
  const rows: WorkflowView['graph']['nodes'][] = [];
  const nodes = workflow.graph.nodes;
  for (let pass = 0; pass < nodes.length; pass += 1) {
    const row = nodes.filter((node) => !placed.has(node.id) && node.dependsOn.every((parent) => placed.has(parent)));
    if (!row.length) break;
    for (const node of row) placed.set(node.id, rows.length);
    rows.push(row);
  }
  return rows;
}

export default function AgentWorkflowsPage() {
  return (
    <div className={styles.route}>
      <SectionMasthead area="agents" active="workflows" />

      <section className={styles.sectionHead}>
        <div>
          <h1><MgIcon name="branch" size={18} /> Workflow graphs</h1>
          <p>
            {catalog.workflows.length} registered DAGs and {catalog.workflows.reduce((total, workflow) => total + workflow.nodeCount, 0)} nodes.
            Edges come from each node&apos;s <code>dependsOn</code>; a cyan node is an approval gate. Nothing executes from this page —
            the orchestration runtime is not connected.
          </p>
        </div>
        <Link href="/build/agents/studio">Agent Studio <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }}>
        {catalog.workflows.map((workflow) => {
          const rows = levels(workflow);
          return (
          <section key={workflow.slug} className={styles.panel}>
            <div className={styles.panelHead}>
              <MgIcon name="workflow" size={16} />
              <h3>{workflow.name}</h3>
              <small>{workflow.nodeCount} nodes</small>
            </div>
            <p className={styles.note}>{workflow.description}</p>

            <div className={styles.graph}>
              {rows.map((row) => (
                <div key={row.map((node) => node.id).join('-')} className={styles.graphRow}>
                  {row.map((node, position) => (
                    <span key={node.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span className={styles.node} data-gate={node.approvalRequired ? 'true' : undefined}>
                        <strong>{node.name}</strong>
                        <small>{node.agentId.replace('agent_', '')}{node.approvalRequired ? ' · approval' : ''}</small>
                      </span>
                      {position < row.length - 1 ? <span className={styles.arrow} aria-hidden="true">→</span> : null}
                    </span>
                  ))}
                  {row !== rows[rows.length - 1] ? <span className={styles.arrow} aria-hidden="true">↓</span> : null}
                </div>
              ))}
            </div>

            <div className={styles.badgeRow}>
              <span className={styles.badge} data-tone="muted">v{workflow.version}</span>
              <span className={styles.badge} data-tone="muted">{workflow.validationStatus ?? 'unrecorded'}</span>
              <span className={styles.badge} data-tone="violet">{workflow.graph.nodes.filter((node) => node.approvalRequired).length} gates</span>
            </div>
            <div className={styles.tags}>
              {workflow.agentSlugs.map((slug) => (
                <Link key={`${workflow.slug}-${slug}`} href={`/build/agents/${slug}`} className={styles.tag}>{slug}</Link>
              ))}
            </div>
          </section>
          );
        })}
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHead}><MgIcon name="lock" size={16} /><h3>Execution state</h3></div>
        <p className={styles.note}>
          No workflow has run. A run requires the execution engine, a resolved provider and, for the gated nodes, an approver.
          This page therefore reports the registered graph and its policies only — it does not animate a success that never happened.
        </p>
      </div>
    </div>
  );
}