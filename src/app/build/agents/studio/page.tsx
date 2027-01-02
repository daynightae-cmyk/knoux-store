import { pageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog } from '@/lib/market-agents/catalog';

export const metadata = pageMetadata('استوديو وكلاء KNOuX', 'نظرة على الوكلاء والمسارات وسياسات الموافقة ومسارات المزوّدين المسجلة في السجل المحلي.', '/build/agents/studio');

export default function AgentStudioPage() {
  const gates = catalog.agents.filter((agent) => agent.approvalPolicy?.required).length;
  const handoffs = catalog.agents.reduce((total, agent) => total + agent.handoffContracts.length, 0);
  const nodes = catalog.workflows.reduce((total, workflow) => total + workflow.nodeCount, 0);
  const tools = new Set(catalog.agents.flatMap((agent) => agent.toolAllowlist.map((tool) => tool.toolId))).size;
  const localRuntime = catalog.agents.some((agent) => agent.providerRequirements?.localRuntimeOk);

  return (
    <div className={`${styles.route} ${styles.studioFit}`}>
      <SectionMasthead area="agents" active="studio" />

      <section className={styles.sectionHead}>
        <div>
          <h1><MgIcon name="network" size={18} /> استوديو الوكلاء</h1>
          <p>قراءة واعية للسجل الحقيقي للوكيل والسياسات والمخططات. التأليف والتنفيذ غير متصلين هنا؛ لا يُفترض أن المحرر جاهز.</p>
        </div>
        <Link href="/build/agents">العودة إلى الدليل <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.studioStats} aria-label="إحصاءات الاستوديو">
        <div className={styles.statCard}><i><MgIcon name="bot" size={17} /></i><span><b>{catalog.agents.length}</b><span>وكيلًا مسجّلًا</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="workflow" size={17} /></i><span><b>{catalog.workflows.length}</b><span>DAG مسجّلًا</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="branch" size={17} /></i><span><b>{nodes}</b><span>عقدة workflow</span></span></div>
        <div className={styles.statCard}><i><MgIcon name="key" size={17} /></i><span><b>{gates}</b><span>بوابة موافقة</span></span></div>
      </div>

      <div className={styles.studioColumns}>
        <div className={styles.studioMain}>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="workflow" size={16} /><h2>سير العمل المسجل ({catalog.workflows.length})</h2></div>
            <div className={styles.slotTable}>
              {catalog.workflows.slice(0, 4).map((workflow) => (
                <div key={workflow.slug} className={styles.slotRow}>
                  <strong>{workflow.name}</strong>
                  <span>{workflow.description}</span>
                  <em><bdi dir="ltr">{workflow.nodeCount} عقدة</bdi></em>
                </div>
              ))}
            </div>
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/agents/workflows">
              <MgIcon name="branch" size={13} /> افتح مخططات سير العمل
            </Link>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="shield" size={16} /><h2>السياسات المعلنة والمزوّد</h2></div>
            <dl className={styles.specList}>
              <div><dt>بوابات الموافقة</dt><dd><bdi dir="ltr">{gates}</bdi> وكيل يحتاج موافقة قبل التنفيذ</dd></div>
              <div><dt>التسليمات</dt><dd><bdi dir="ltr">{handoffs}</bdi> عقد تسليم موقّت بين الوكلاء</dd></div>
              <div><dt>الأدوات المسموحة</dt><dd><bdi dir="ltr">{tools}</bdi> معرف أدوات فريد</dd></div>
              <div><dt>Runtime محلي</dt><dd>{localRuntime ? 'مقبول لوكيل واحد على الأقل' : 'غير مقبول لسجل الوكلاء الحالي'}</dd></div>
            </dl>
          </section>
        </div>

        <aside className={styles.studioAside}>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="settings" size={16} /><h2>تأليف الوكيل</h2></div>
            <button type="button" className={`${styles.button} ${styles.smallButton}`} disabled title="المحرر غير متصل: محرك التأليف غير متصل">
              <MgIcon name="bot" size={13} /> إنشاء وكيل
            </button>
            <p className={styles.note}><strong>السبب:</strong> المحرر غير متصل. التشغيل يتطلب runtime/جلسة مشغّل غير متصلة.</p>
            <ol className={styles.steps}>
              <li>اختر وكيلًا مسجّلًا واقرأ مهمته وقدراته من السجل.</li>
              <li>راجع متطلبات المزوّد والسياق والأدوات المسموحة.</li>
              <li>راجع موافقات العقد قبل أي تشغيل حيّ.</li>
            </ol>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="plug" size={16} /><h2>ما المطلوب لتفعيل التأليف؟</h2></div>
            <dl className={styles.specList}>
              <div><dt>محرك التأليف</dt><dd>غير متصل</dd></div>
              <div><dt>الجلسة المشغّلة</dt><dd>غير متصلة</dd></div>
              <div><dt>المزوّدون</dt><dd>غير مطلوبين للتسجيل؛ مطلوبون للتشغيل</dd></div>
            </dl>
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/providers"><MgIcon name="cable" size={13} /> افتح المزوّدين</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
