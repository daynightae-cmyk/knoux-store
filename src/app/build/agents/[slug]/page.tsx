import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from '@/components/market-agents/market-agents.module.css';
import { Artwork, monogram } from '@/components/market-agents/shared/artwork';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { CopyAgentJson } from '@/components/market-agents/agents/CopyAgentJson';
import { capabilityLabel, registryValueLabel } from '@/lib/market-agents/capabilities';
import { agentAsset, agentBySlug, catalog, workflowsForAgent } from '@/lib/market-agents/catalog';
import { roleLabel } from '@/lib/market-agents/roles';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ slug: string }> }>): Promise<Metadata> {
  const { slug } = await params;
  const agent = agentBySlug(slug);
  if (!agent) return { title: 'تعريف الوكيل غير موجود — KNOuX' };
  return { title: `${agent.displayName} — وكلاء KNOuX`, description: agent.summary };
}

export function generateStaticParams() {
  return catalog.agents.map((agent) => ({ slug: agent.slug }));
}

function permissionLabel(permission: string): string {
  if (permission === 'modify') return 'تعديل مسموح';
  if (permission === 'read') return 'قراءة فقط';
  if (permission === 'execute') return 'تنفيذ مسموح';
  return permission.replaceAll('_', ' ');
}

export default async function AgentProfilePage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const agent = agentBySlug(slug);
  if (!agent) notFound();

  const workflows = workflowsForAgent(agent);
  const providers = agent.providerRequirements;
  const role = roleLabel(agent.role);

  return (
    <div className={`${styles.route} ${styles.profileFit}`}>
      <SectionMasthead area="agents" active="directory" />

      <section className={styles.detailHero}>
        <div>
          <nav className={styles.breadcrumb} aria-label="مسار التنقل">
            <Link href="/build/agents">الوكلاء</Link><span aria-hidden="true">/</span>
            <Link href="/build/agents">الدليل</Link><span aria-hidden="true">/</span>
            <bdi dir="ltr">{agent.displayName}</bdi>
          </nav>
          <span className={styles.heroKicker}><i aria-hidden="true" />{role}</span>
          <h1 className={styles.detailTitle}><bdi dir="ltr">{agent.displayName}</bdi></h1>
          <p className={styles.detailLede} dir="ltr">{agent.mission}</p>
          <div className={styles.badgeRow}>
            <span className={styles.badge} data-tone="gold"><bdi dir="ltr">v{agent.version}</bdi></span>
            <span className={styles.badge} data-tone="violet">{permissionLabel(agent.permissionLevel)}</span>
            <span className={styles.badge} data-tone="muted">نشط</span>
            <span className={styles.badge} data-tone="muted">{providers?.required ? 'مزوّد مطلوب' : 'لا يلزم مزوّد'}</span>
          </div>
        </div>
        <div className={styles.detailArtWrap}>
          <Artwork
            asset={agentAsset(agent.slug)}
            monogram={monogram(agent.displayName)}
            label={role}
            icon="bot"
            sizes="(max-width: 980px) 90vw, 34vw"
          />
        </div>
      </section>

      <div className={styles.profileColumns}>
        <div className={styles.profileMain}>
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <MgIcon name="sparkles" size={16} /><h2>القدرات ({agent.capabilities.length})</h2>
            </div>
            <div className={styles.tags}>
              {agent.capabilities.map((capability) => (
                <span key={capability} className={styles.tag}>{capabilityLabel(capability)}</span>
              ))}
            </div>

            <div className={styles.panelHead}><MgIcon name="shield" size={16} /><h3>حدود المهمة</h3></div>
            <div className={styles.tags}>
              {agent.nonGoals.length
                ? agent.nonGoals.map((goal) => <span key={goal} className={styles.tag}>{capabilityLabel(goal)}</span>)
                : <span className={styles.note}>لا توجد حدود مهام معلنة.</span>}
            </div>

            <div className={styles.panelHead}><MgIcon name="compass" size={16} /><h3>أنواع المهام المدعومة</h3></div>
            <div className={styles.tags}>
              {agent.supportedTaskTypes.map((task) => (
                <span key={task} className={styles.tag}>{registryValueLabel(task)}</span>
              ))}
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="cable" size={16} /><h2>قائمة الأدوات المسموحة ({agent.toolAllowlist.length})</h2></div>
            <div className={styles.slotTable}>
              {agent.toolAllowlist.map((tool) => (
                <div key={tool.toolId} className={styles.slotRow}>
                  <strong>{tool.name}</strong>
                  <span>{registryValueLabel(tool.toolId)}</span>
                  <em>{permissionLabel(tool.permission)}</em>
                </div>
              ))}
              {!agent.toolAllowlist.length ? <p className={styles.note}>هذا التعريف لا يعلن أي أدوات.</p> : null}
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="workflow" size={16} /><h2>سير العمل المرتبط ({workflows.length})</h2></div>
            {workflows.length ? (
              <div className={styles.slotTable}>
                {workflows.map((workflow) => (
                  <div key={workflow.slug} className={styles.slotRow}>
                    <strong>{workflow.name}</strong>
                    <span>{workflow.description}</span>
                    <em><bdi dir="ltr">{workflow.nodeCount} عقدة</bdi></em>
                  </div>
                ))}
              </div>
            ) : <p className={styles.note}>لا يضع مخطط مسجل حاليًا هذا الوكيل ضمن سير العمل.</p>}
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/agents/workflows">
              <MgIcon name="branch" size={13} /> افتح مخططات سير العمل
            </Link>
          </section>
        </div>

        <aside className={styles.profileAside}>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="shieldCheck" size={16} /><h2>عقد التنفيذ</h2></div>
            <dl className={styles.specList}>
              <div><dt>المزوّد</dt><dd>{providers?.required ? providers.categories.map(registryValueLabel).join(' · ') : 'غير مطلوب'}</dd></div>
              <div><dt>قدرات المزوّد</dt><dd>{providers?.capabilities.map(registryValueLabel).join(' · ') ?? 'غير معلن'}</dd></div>
              <div>
                <dt>نافذة السياق</dt>
                <dd>{agent.modelCapabilityRequirements?.minContextWindow
                  ? <bdi dir="ltr">{agent.modelCapabilityRequirements.minContextWindow.toLocaleString('en-US')} توكن</bdi>
                  : 'غير معلن'}</dd>
              </div>
              <div><dt>الموافقة</dt><dd>{agent.approvalPolicy?.required ? agent.approvalPolicy.approvers.map(registryValueLabel).join('، ') : 'غير مطلوبة'}</dd></div>
              <div>
                <dt>الميزانية لكل تشغيل</dt>
                <dd>{agent.budgetPolicy?.maxCostUsdPerRun
                  ? <bdi dir="ltr">${agent.budgetPolicy.maxCostUsdPerRun.toFixed(2)} USD</bdi>
                  : 'غير معلن'}</dd>
              </div>
              <div>
                <dt>حد التوكنات</dt>
                <dd>{agent.budgetPolicy?.maxTokensPerRun
                  ? <bdi dir="ltr">{agent.budgetPolicy.maxTokensPerRun.toLocaleString('en-US')}</bdi>
                  : 'غير معلن'}</dd>
              </div>
              <div><dt>المخرجات</dt><dd>{agent.outputArtifactTypes.map(registryValueLabel).join(' · ') || 'غير معلن'}</dd></div>
            </dl>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="play" size={16} /><h2>تشغيل الوكيل</h2></div>
            <button
              type="button"
              className={`${styles.button} ${styles.smallButton}`}
              disabled
              aria-describedby="runtime-blocker"
              title="التشغيل يتطلب runtime/جلسة مشغّل غير متصلة"
            >
              <MgIcon name="lock" size={13} /> تشغيل الوكيل
            </button>
            <p id="runtime-blocker" className={styles.note}>التشغيل يتطلب runtime/جلسة مشغّل غير متصلة.</p>
            <CopyAgentJson json={JSON.stringify(agent)} />
          </section>
        </aside>
      </div>

    </div>
  );
}
