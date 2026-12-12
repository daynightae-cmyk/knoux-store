import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from '@/components/market-agents/market-agents.module.css';
import { Artwork, monogram } from '@/components/market-agents/shared/artwork';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { agentAsset, agentBySlug, catalog, workflowsForAgent } from '@/lib/market-agents/catalog';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ slug: string }> }>): Promise<Metadata> {
  const { slug } = await params;
  const agent = agentBySlug(slug);
  if (!agent) return { title: 'Agent not found — KNOUX Agents' };
  return { title: `${agent.displayName} — KNOUX Agents`, description: agent.summary };
}

export function generateStaticParams() {
  return catalog.agents.map((agent) => ({ slug: agent.slug }));
}

export default async function AgentProfilePage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const agent = agentBySlug(slug);
  if (!agent) notFound();

  const workflows = workflowsForAgent(agent);
  const providers = agent.providerRequirements;

  return (
    <div className={styles.route}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/build/agents">Agents</Link>
        <span>/</span>
        <Link href="/build/agents">Directory</Link>
        <span>/</span>
        <span aria-current="page">{agent.displayName}</span>
      </nav>

      <section className={styles.detailHero}>
        <div>
          <span className={styles.heroKicker}><i aria-hidden="true" />{agent.role.replaceAll('_', ' ')}</span>
          <h1 className={styles.detailTitle}>{agent.displayName}</h1>
          <p className={styles.detailLede}>{agent.mission}</p>
          <div className={styles.badgeRow} style={{ marginTop: 12 }}>
            <span className={styles.badge} data-tone="gold">v{agent.version}</span>
            <span className={styles.badge} data-tone="violet">{agent.permissionLevel} permission</span>
            <span className={styles.badge} data-tone="muted">{agent.status}</span>
            <span className={styles.badge} data-tone="muted">{agent.providerRequirements?.required ? 'provider required' : 'no provider'}</span>
          </div>
        </div>
        <div className={styles.detailArtWrap}>
          <Artwork asset={agentAsset(agent.slug)} monogram={monogram(agent.displayName)} label={agent.role.replaceAll('_', ' ')} icon="bot" sizes="(max-width: 980px) 90vw, 34vw" />
        </div>
      </section>

      <div className={styles.columns}>
        <div style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }}>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="sparkles" size={16} /><h3>Capabilities</h3><small>{agent.capabilities.length}</small></div>
            <div className={styles.tags}>
              {agent.capabilities.map((capability) => <span key={capability} className={styles.tag}>{capability.replaceAll('_', ' ')}</span>)}
            </div>
            <div className={styles.panelHead} style={{ marginTop: 6 }}><MgIcon name="shield" size={16} /><h3>Non-goals</h3></div>
            <div className={styles.tags}>
              {agent.nonGoals.map((goal) => <span key={goal} className={styles.tag}>{goal}</span>)}
              {!agent.nonGoals.length ? <span className={styles.note}>No non-goals declared.</span> : null}
            </div>
            <div className={styles.panelHead} style={{ marginTop: 6 }}><MgIcon name="compass" size={16} /><h3>Task types</h3></div>
            <div className={styles.tags}>
              {agent.supportedTaskTypes.map((task) => <span key={task} className={styles.tag}>{task.replaceAll('_', ' ')}</span>)}
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="cable" size={16} /><h3>Tool allowlist</h3><small>{agent.toolAllowlist.length}</small></div>
            <div className={styles.slotTable}>
              {agent.toolAllowlist.map((tool) => (
                <div key={tool.toolId} className={styles.slotRow}>
                  <strong>{tool.name}</strong>
                  <span>{tool.toolId}</span>
                  <em>{tool.permission}</em>
                </div>
              ))}
              {!agent.toolAllowlist.length ? <p className={styles.note}>This definition declares no tools.</p> : null}
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="workflow" size={16} /><h3>Workflows that include this agent</h3><small>{workflows.length}</small></div>
            {workflows.length ? (
              <div className={styles.slotTable}>
                {workflows.map((workflow) => (
                  <div key={workflow.slug} className={styles.slotRow}>
                    <strong>{workflow.name}</strong>
                    <span>{workflow.description}</span>
                    <em>{workflow.nodeCount} nodes</em>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.note}>No registered workflow currently places this agent on its graph.</p>
            )}
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/agents/workflows">
              <MgIcon name="branch" size={13} /> Open workflow graphs
            </Link>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="network" size={16} /><h3>Handoff contracts</h3><small>{agent.handoffContracts.length}</small></div>
            {agent.handoffContracts.length ? (
              <div className={styles.slotTable}>
                {agent.handoffContracts.map((contract) => (
                  <div key={`${contract.toAgent}-${contract.requiredOutputKeys.join('-')}`} className={styles.slotRow}>
                    <strong>→ {contract.toAgent}</strong>
                    <span>{contract.requiredOutputKeys.join(' · ') || 'No required keys declared'}</span>
                    <em>{contract.approvalRequired ? 'approval' : 'direct'}</em>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.note}>This agent terminates a graph; no handoff is declared.</p>
            )}
          </section>
        </div>

        <div style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }}>
          <aside className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="shieldCheck" size={16} /><h3>Execution contract</h3></div>
            <div className={styles.specList}>
              <div><dt>Provider</dt><dd>{providers?.required ? providers.categories.join(' · ') : 'Not required'}</dd></div>
              <div><dt>Capabilities</dt><dd>{providers?.capabilities.join(' · ') ?? 'Not declared'}</dd></div>
              <div><dt>Context window</dt><dd>{agent.modelCapabilityRequirements?.minContextWindow ? `${agent.modelCapabilityRequirements.minContextWindow.toLocaleString('en-US')} tokens` : 'Not declared'}</dd></div>
              <div><dt>Approval</dt><dd>{agent.approvalPolicy?.required ? agent.approvalPolicy.approvers.join(', ') : 'Not required'}</dd></div>
              <div><dt>Budget / run</dt><dd>{agent.budgetPolicy?.maxCostUsdPerRun ? `$${agent.budgetPolicy.maxCostUsdPerRun.toFixed(2)}` : 'Not declared'}</dd></div>
              <div><dt>Token ceiling</dt><dd>{agent.budgetPolicy?.maxTokensPerRun ? agent.budgetPolicy.maxTokensPerRun.toLocaleString('en-US') : 'Not declared'}</dd></div>
              <div><dt>Artifacts</dt><dd>{agent.outputArtifactTypes.join(' · ') || 'Not declared'}</dd></div>
            </div>
          </aside>

          <aside className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="play" size={16} /><h3>Run this agent</h3></div>
            <div className={styles.empty} style={{ padding: '20px 14px' }}>
              <MgIcon name="lock" size={22} />
              <strong>Execution is not connected</strong>
              <p>
                A run needs a resolved provider, the orchestration engine and — for this agent — {agent.approvalPolicy?.required ? `approval from ${agent.approvalPolicy.approvers.join(', ')}` : 'a signed-in operator'}.
                None is available on this deployment, so the action is disabled.
              </p>
            </div>
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/providers">
              <MgIcon name="plug" size={13} /> Check provider status
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}