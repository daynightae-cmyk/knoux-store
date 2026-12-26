import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { AgentDirectory, type AgentCardData } from '@/components/market-agents/agents/agent-directory';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { agentAsset, agentRoles, catalog } from '@/lib/market-agents/catalog';
import { roleLabel } from '@/lib/market-agents/roles';

export const metadata: Metadata = {
  title: 'وكلاء KNOuX — السجل المعتمد',
  description:
    'عشرون تعريف وكيل حقيقي من سجل KNOuX: الأدوار والقدرات والأدوات وسياسة الموافقة ومتطلبات المزوّد.',
};

export default function AgentsDirectoryPage() {
  const agents: AgentCardData[] = catalog.agents.map((agent) => ({
    slug: agent.slug,
    displayName: agent.displayName,
    role: agent.role,
    roleLabel: roleLabel(agent.role),
    summary: agent.summary,
    capabilities: agent.capabilities,
    art: agentAsset(agent.slug),
  }));

  const roleCounts = agentRoles().map((role) => ({
    id: role,
    label: roleLabel(role),
    count: catalog.agents.filter((agent) => agent.role === role).length,
  }));

  const totalCapabilities = catalog.agents.reduce((total, agent) => total + agent.capabilities.length, 0);
  const approvalGates = catalog.agents.filter((agent) => agent.approvalPolicy?.required).length;
  /* Every number in this band is a local count over the parsed registry
     records; the tooltip names the source instead of implying a live service. */
  const registrySource = `عدّ محلي من سجلات السجل: ${catalog.agents.length} ملف وكيل + ${catalog.workflows.length} ملف workflow`;

  return (
    <div className={`${styles.route} ${styles.agentFit}`}>
      <SectionMasthead area="agents" active="directory" />

      <section className={`${styles.hero} ${styles.heroCompact} ${styles.agentHero}`}>
        <div className={styles.heroCopy}>
          <span className={styles.heroKicker}><i aria-hidden="true" />مدعوم بالذكاء الاصطناعي من KNOuX</span>
          <h1 className={styles.heroTitle}>
            وكلاء KNOuX <em>منظومة الجيل القادم.</em>
          </h1>
          <p className={styles.heroLede}>
            {catalog.agents.length} وكيلًا مسجّلًا بمهام وقدرات وسياسات موافقة معلنة — كل ملف يوضح ما يسمح به تعريفه
            وأين يتوقف التنفيذ.
          </p>
          <div className={styles.heroActions}>
            <a className={`${styles.button} ${styles.agentCta}`} href="#directory">
              <MgIcon name="compass" size={16} /> استكشف كل الوكلاء
            </a>
            <Link className={`${styles.button} ${styles.buttonGhost}`} href="/build/agents/studio">
              <MgIcon name="network" size={16} /> استوديو الوكلاء
            </Link>
          </div>
        </div>

        <ul className={styles.heroStats} title={registrySource} aria-label="إحصاءات محلية من سجلات السجل">
          <li><strong>{catalog.agents.length}</strong><span>وكيلًا</span></li>
          <li><strong>{catalog.workflows.length}</strong><span>سير عمل</span></li>
          <li><strong>{totalCapabilities}</strong><span>قدرة</span></li>
          <li><strong>{approvalGates}</strong><span>بوابة موافقة</span></li>
        </ul>

        <div className={styles.heroArtWrap} aria-hidden="true">
          <span className={styles.agentMesh} />
          <Image
            src="/creative/build-v3-nebula.webp"
            alt=""
            width={1024}
            height={640}
            sizes="(max-width: 1180px) 0px, 22vw"
          />
        </div>
      </section>

      <div className={styles.agentColumns} id="directory">
        <AgentDirectory agents={agents} roles={roleCounts} />
      </div>
    </div>
  );
}
