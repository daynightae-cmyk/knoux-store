'use client';

import Link from 'next/link';
import { useState } from 'react';
import styles from '@/components/market-agents/market-agents.module.css';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog } from '@/lib/market-agents/catalog';
import type { WorkflowView } from '@/lib/market-agents/types';
import { agentBySlug } from '@/lib/market-agents/catalog';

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

function nodeLabel(node: WorkflowView['graph']['nodes'][number]): string {
  const agent = agentBySlug(node.agentId.replace('agent_', ''));
  return agent?.displayName ?? node.name;
}

export default function AgentWorkflowsPage() {
  const [page, setPage] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const pageSize = showAll ? catalog.workflows.length : 3;
  const pageCount = Math.max(1, Math.ceil(catalog.workflows.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const shown = showAll ? catalog.workflows : catalog.workflows.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const totalNodes = catalog.workflows.reduce((total, workflow) => total + workflow.nodeCount, 0);

  return (
    <div className={`${styles.route} ${styles.workflowFit}`}>
      <SectionMasthead area="agents" active="workflows" />

      <section className={styles.workflowTop}>
        <div className={styles.sectionHead}>
          <div>
            <h1><MgIcon name="branch" size={18} /> مخططات سير العمل</h1>
            <p>{catalog.workflows.length} DAG مسجّل و<bdi dir="ltr">{totalNodes}</bdi> عقدة. لا شيء يُنفَّذ من هذه الصفحة — محرك التنسيق غير متصل.</p>
          </div>
        </div>
        <button
          type="button"
          className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`}
          onClick={() => { setShowAll((value) => !value); setPage(0); }}
        >
          {showAll ? 'عرض 3 بطاقات' : 'عرض الكل'}
        </button>
      </section>

      <div className={styles.workflowGrid}>
        {shown.map((workflow) => {
          const rows = levels(workflow);
          const gateCount = workflow.graph.nodes.filter((node) => node.approvalRequired).length;
          return (
            <section key={workflow.slug} className={`${styles.panel} ${styles.workflowCard}`}>
              <div className={styles.panelHead}>
                <MgIcon name="workflow" size={16} />
                <h2>{workflow.name}</h2>
                <small><bdi dir="ltr">{workflow.nodeCount} عقدة</bdi></small>
              </div>
              <p className={styles.note}>{workflow.description}</p>

              <div className={styles.workflowDag} aria-label={`مخطط ${workflow.name}`}>
                {rows.map((row, rowIndex) => (
                  <div key={row.map((node) => node.id).join('-')} className={styles.workflowLevel}>
                    {row.map((node) => {
                      const gate = node.approvalRequired;
                      return (
                        <span key={node.id} className={styles.workflowNode} data-gate={gate ? 'true' : undefined} title={node.description || nodeLabel(node)}>
                          <strong>{nodeLabel(node)}</strong>
                          {gate ? <small>بوابة موافقة</small> : null}
                        </span>
                      );
                    })}
                    {rowIndex < rows.length - 1 ? <span className={styles.arrow} aria-hidden="true">←</span> : null}
                  </div>
                ))}
              </div>

              <div className={styles.badgeRow}>
                <span className={`${styles.badge} ${styles.workflowBadge}`} data-tone="muted"><bdi dir="ltr">v{workflow.version}</bdi></span>
                <span className={`${styles.badge} ${styles.workflowBadge}`} data-tone="muted">{workflow.validationStatus === 'valid' ? 'صالح' : 'غير موثق'}</span>
                <span className={`${styles.badge} ${styles.workflowBadge}`} data-tone="violet"><bdi dir="ltr">{gateCount}</bdi> بوابة</span>
              </div>

              <div className={styles.workflowAgentLinks}>
                {workflow.agentSlugs.slice(0, 4).map((slug) => {
                  const agent = agentBySlug(slug);
                  return (
                    <Link key={`${workflow.slug}-${slug}`} href={`/build/agents/${slug}`} className={styles.tag}>
                      {agent?.displayName ?? slug}
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {!showAll ? (
        <nav className={styles.workflowPager} aria-label="صفحات مخططات سير العمل">
          <button type="button" className={styles.pagerBtn} disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>السابق</button>
          <span className={styles.pagerStatus}>صفحة <bdi dir="ltr">{safePage + 1}</bdi> من <bdi dir="ltr">{pageCount}</bdi></span>
          <button type="button" className={styles.pagerBtn} disabled={safePage >= pageCount - 1} onClick={() => setPage(safePage + 1)}>التالي</button>
        </nav>
      ) : null}

      <div className={styles.panel}>
        <div className={styles.panelHead}><MgIcon name="lock" size={16} /><h2>حالة التنفيذ</h2></div>
        <p className={styles.note}>لا توجد أي تشغيلات مسجلة. يتطلب التنفيذ engine تشغيلًا ومزوّدًا ودور موافقة للعقد البوابية؛ البيانات هنا من السجل فقط.</p>
      </div>
    </div>
  );
}
