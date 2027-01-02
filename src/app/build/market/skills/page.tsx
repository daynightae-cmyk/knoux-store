import { pageMetadata } from '@/lib/metadata';
import Link from 'next/link';
import styles from '@/components/market-agents/market-agents.module.css';
import { MgIcon } from '@/components/market-agents/shared/icons';
import { SectionMasthead } from '@/components/market-agents/shared/section';
import { catalog, registryIntegrity } from '@/lib/market-agents/catalog';

export const metadata = pageMetadata('KNOuX Skills — exclusive skill packs', 'Exclusive owner-authored KNOuX skill packs: real steps, inputs, outputs and companion agents from the approved registry.', '/build/market/skills');

/**
 * The KNOuX Skills storefront.
 *
 * Every card is a record from the validated skill registry. The seal marks
 * owner-authored originals. A card states the steps, the inputs, the outputs
 * and the registered agents that can run it — and nothing it cannot prove:
 * no price, no rating, no fake "install" action. The primary action opens the
 * companion agent that can execute the skill.
 */
export default function MarketSkillsPage() {
  const { skills } = catalog;
  const integrity = registryIntegrity.skills;

  return (
    <div className={styles.route}>
      <SectionMasthead area="market" active="skills" searchAction="/build/market/catalog" />

      <section className={styles.sectionHead}>
        <div>
          <h1><MgIcon name="gem" size={18} /> KNOuX Skills</h1>
          <p>
            {skills.length} exclusive packs — every step in the approved registry.
          </p>
        </div>
        <Link href="/build/market">Back to overview <MgIcon name="arrow" size={12} /></Link>
      </section>

      <div className={styles.panel}>
        <div className={styles.panelHead}><MgIcon name="shieldCheck" size={16} /><h2>Registry integrity</h2></div>
        <p className={styles.note}>
          parsed {integrity.parsed}/{integrity.total} skill records
          {integrity.rejected.length > 0 ? ` — rejected: ${integrity.rejected.join(', ')}` : ' — none rejected'}
          . A record that fails validation is dropped, never rendered half-populated.
        </p>
      </div>

      <div className={styles.skillsGrid}>
        {skills.map((skill) => (
          <article key={skill.id} className={styles.skillCard}>
            <span className={styles.skillSeal} title={skill.seal.description}>
              <span className={styles.skillSealMark} aria-hidden="true">{skill.seal.mark}</span>
              <span className={styles.skillSealLabel}>{skill.seal.label}</span>
            </span>
            <h2 className={styles.skillTitle}>{skill.displayName}</h2>
            <p className={styles.skillSummary} dir="auto">{skill.summary}</p>
            <div className={styles.skillMeta}>
              <span className={styles.skillTag}>{skill.kind}</span>
              <span className={styles.skillTag}>{skill.steps.length} steps</span>
              <span className={styles.permission}>{skill.permissionLevel}</span>
              {skill.approvalPolicy?.required ? <span className={styles.skillTag}>approval</span> : null}
            </div>
            <div className={styles.skillAgents}>
              <MgIcon name="bot" size={13} />
              {skill.agents.length > 0 ? (
                skill.agents.map((agent, index) => (
                  <span key={agent.slug}>
                    {index > 0 ? ' · ' : ''}
                    <b>{agent.name}</b>
                  </span>
                ))
              ) : (
                <span>لا وكلاء مسجّلون</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
