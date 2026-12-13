import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { AgentDirectory, type AgentCardData } from '@/components/market-agents/agents/agent-directory';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { agentAsset, agentBySlug, agentRoles, catalog } from '@/lib/market-agents/catalog';

export const metadata: Metadata = {
  title: 'KNOUX Agents — the registered roster',
  description: 'Twenty real agent definitions from the KNOUX registry: roles, capabilities, tools, approval policy and provider requirements.',
};

const ROLE_LABELS: Record<string, string> = {
  technical_architecture: 'Architecture',
  product_strategy: 'Strategy',
  ux_research: 'Research',
  visual_design: 'Design',
  brand_strategy: 'Brand',
  design_systems: 'Design systems',
  web_build: 'Web build',
  frontend_engineering: 'Frontend',
  fullstack_engineering: 'Full-stack',
  three_d_art_direction: '3D direction',
  three_d_creation: '3D creation',
  motion_design: 'Motion',
  copywriting: 'Copy',
  code_review: 'Code review',
  visual_qa: 'Visual QA',
  test_engineering: 'Testing',
  security_review: 'Security',
  planning: 'Planning',
  research: 'Research',
  direction: 'Direction',
};

export default function AgentsDirectoryPage() {
  const agents: AgentCardData[] = catalog.agents.map((agent) => ({
    slug: agent.slug,
    displayName: agent.displayName,
    role: agent.role,
    roleLabel: ROLE_LABELS[agent.role] ?? agent.role.replaceAll('_', ' '),
    status: agent.status,
    summary: agent.summary,
    capabilities: agent.capabilities,
    permissionLevel: agent.permissionLevel,
    providerRequired: agent.providerRequirements?.required ?? false,
    version: agent.version,
    art: agentAsset(agent.slug),
  }));

  const roleCounts = agentRoles().map((role) => ({
    id: role,
    label: ROLE_LABELS[role] ?? role.replaceAll('_', ' '),
    count: catalog.agents.filter((agent) => agent.role === role).length,
  }));

  const featured = agentBySlug('director') ?? catalog.agents[0];
  const totalCapabilities = catalog.agents.reduce((total, agent) => total + agent.capabilities.length, 0);

  return (
    <div className={`${styles.route} ${styles.agentFit}`}>
      <SectionMasthead area="agents" active="directory" />

      <section className={`${styles.hero} ${styles.heroCompact}`}>
        <div className={styles.heroCopy}>
          <span className={styles.heroKicker}><i aria-hidden="true" />AI POWERED BY KNOUX</span>
          <h1 className={styles.heroTitle}>KNOUX Agents<br /><em>The next-gen agent ecosystem.</em></h1>
          <p className={styles.heroLede}>
            {catalog.agents.length} registered agents with declared missions, capabilities and approval policies — every profile
            states what its definition allows, and where execution is blocked.
          </p>
          <div className={styles.heroActions}>
            <a className={`${styles.button} ${styles.agentCta}`} href="#directory"><MgIcon name="compass" size={16} /> Explore all agents</a>
            <Link className={`${styles.button} ${styles.buttonGhost}`} href="/build/agents/studio"><MgIcon name="network" size={16} /> Agent Studio</Link>
          </div>
        </div>
        <div className={styles.heroArtWrap}>
          <span className={styles.orbit} aria-hidden="true"><i /><i /></span>
          <Image
            src="/images/market-agents/hero/agents-agent.webp"
            alt="A gold-trimmed humanoid AI agent reaching toward floating violet holographic panels"
            width={2048}
            height={1024}
            priority
            sizes="(max-width: 980px) 92vw, 42vw"
          />
        </div>
      </section>

      <div className={styles.columns}>
        <div style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }} id="directory">
          <AgentDirectory agents={agents} roles={roleCounts} />
        </div>

        <aside style={{ display: 'grid', gap: 'clamp(12px, 1.4vw, 18px)' }}>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="activity" size={16} /><h3>Registry at a glance</h3></div>
            <ul className={styles.heroStats}>
            <li><strong>{catalog.agents.length}</strong><span>agents</span></li>
            <li><strong>{catalog.workflows.length}</strong><span>workflows</span></li>
            <li><strong>{totalCapabilities}</strong><span>capabilities</span></li>
            <li><strong>{catalog.agents.filter((agent) => agent.approvalPolicy?.required).length}</strong><span>approval gates</span></li>
          </ul>
          </section>
          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="bot" size={16} /><h3>Agent details</h3></div>
            <div style={{ display: 'grid', gap: 6 }}>
              <span className={styles.badge} data-tone="gold">{ROLE_LABELS[featured.role] ?? featured.role}</span>
              <strong style={{ fontSize: 15, fontWeight: 500 }}>{featured.displayName}</strong>
              <p className={styles.note}>{featured.summary}</p>
            </div>
            <dl className={styles.specList}>
              <div><dt>Version</dt><dd>v{featured.version}</dd></div>
              <div><dt>Status</dt><dd>{featured.status}</dd></div>
              <div><dt>Permission level</dt><dd>{featured.permissionLevel}</dd></div>
              <div><dt>Provider</dt><dd>{featured.providerRequirements?.required ? 'Required' : 'Not required'}</dd></div>
              <div><dt>Approval</dt><dd>{featured.approvalPolicy?.required ? featured.approvalPolicy.approvers.join(', ') : 'Not required'}</dd></div>
            </dl>
            <Link className={`${styles.button} ${styles.smallButton}`} href={`/build/agents/${featured.slug}`}>
              Open full profile <MgIcon name="arrow" size={12} />
            </Link>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><MgIcon name="plug" size={16} /><h3>Provider compatibility</h3></div>
            <p className={styles.note}>
              Each definition declares the provider categories and model capabilities it needs. Availability is decided by the
              Providers section at run time — this page never asserts that a model is connected.
            </p>
            <div className={styles.tags}>
              {[...new Set(catalog.agents.flatMap((agent) => agent.providerRequirements?.categories ?? []))].map((category) => (
                <span key={category} className={styles.tag}>{category}</span>
              ))}
            </div>
            <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href="/build/providers">
              <MgIcon name="cable" size={13} /> Inspect providers
            </Link>
          </section>

          <section className={`${styles.panel} ${styles.asidePromo}`}>
            <strong className={styles.headTitle}><i aria-hidden="true" />Build your own roster</strong>
            <p className={styles.note}>Workflows, approvals, handoffs and budgets are all declared in the registry — the studio shows the graph before anything claims to run.</p>
            <Link className={`${styles.button} ${styles.smallButton}`} href="/build/agents/studio">Open Agent Studio <MgIcon name="arrow" size={12} /></Link>
          </section>
        </aside>
      </div>
    </div>
  );
}