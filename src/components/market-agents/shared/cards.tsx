import Link from 'next/link';
import { capabilityLabel } from '@/lib/market-agents/capabilities';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';
import { Artwork, monogram } from './artwork';
import { MgIcon } from './icons';

/**
 * The card family.
 *
 * Market and Agents need different information, not different decoration, so the
 * two cards share one anatomy: artwork, identity, a short truthful line, real
 * metadata, and exactly one primary action. Extracting them keeps the markup in
 * one place instead of three near-identical copies drifting apart.
 */

export type TemplateCardProps = {
  readonly slug: string;
  readonly name: string;
  readonly category: string;
  readonly version: string;
  readonly technologies: readonly string[];
  readonly meta: string;
  readonly art: MarketAsset | null;
  readonly headingLevel?: 'h2' | 'h3';
};

export function TemplateCard({ slug, name, category, version, technologies, meta, art, headingLevel = 'h3' }: TemplateCardProps) {
  const Heading = headingLevel;
  return (
    <article className={styles.card} title={`v${version} · ${meta} · ${technologies.join(', ') || 'no technology list recorded'}`}>
      <div className={styles.cardArt}>
        <Artwork asset={art} monogram={monogram(name)} label={category} icon="layout" />
      </div>
      <div className={styles.cardBody}>
        <Heading className={styles.cardTitle}>{name}</Heading>
        <span className={styles.cardSub}>{category}</span>
        <div className={styles.cardFoot}>
          <span className={styles.cardMeta}>v{version}</span>
          <Link className={styles.cardLink} href={`/build/market/templates/${slug}`}>
            View details <MgIcon name="arrow" size={12} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export type AgentCardProps = {
  readonly slug: string;
  readonly displayName: string;
  readonly roleLabel: string;
  readonly summary: string;
  readonly capabilities: readonly string[];
  readonly art: MarketAsset | null;
};

/**
 * Roster card (Agents directory, E1). Compact, uniform and never clipping live
 * content: the two-line summary is shortened in text (no clamp, no overflow
 * hidden on the card) and the capability tags use the Arabic registry labels.
 */
const SUMMARY_BUDGET = 54;

export function AgentCard({ slug, displayName, roleLabel, summary, capabilities, art }: AgentCardProps) {
  const shortSummary =
    summary.length > SUMMARY_BUDGET ? `${summary.slice(0, SUMMARY_BUDGET - 3).trimEnd()}…` : summary;
  const shown = capabilities.slice(0, 3);
  const hiddenCount = capabilities.length - shown.length;
  const hiddenLabels = capabilities.slice(3).map(capabilityLabel).join('، ');

  return (
    <article className={`${styles.card} ${styles.agentCard}`}>
      <div className={`${styles.cardArt} ${styles.agentArt}`}>
        <Artwork asset={art} monogram={monogram(displayName)} label={roleLabel} icon="bot" sizes="128px" />
      </div>
      <div className={styles.cardBody}>
        <span className={styles.agentRole}>{roleLabel}</span>
        <h3 className={styles.cardTitle}>
          <Link className={styles.cardTitleLink} href={`/build/agents/${slug}`}>
            <bdi dir="ltr">{displayName}</bdi>
          </Link>
        </h3>
        <p className={styles.cardText} dir="ltr" style={{ textAlign: 'right' }}>{shortSummary}</p>
        <div className={styles.tags} aria-label="أبرز القدرات">
          {shown.map((capability) => (
            <span key={capability} className={styles.tag}>{capabilityLabel(capability)}</span>
          ))}
          {hiddenCount > 0 ? (
            <span
              className={`${styles.tag} ${styles.tagMore}`}
              title={hiddenLabels ? `${hiddenCount} قدرات أخرى: ${hiddenLabels}` : `${hiddenCount} قدرات أخرى`}
            >
              +{hiddenCount}
            </span>
          ) : null}
        </div>
      </div>
      <Link className={styles.cardOverlay} href={`/build/agents/${slug}`} aria-label={`فتح ملف ${displayName}`} tabIndex={-1} aria-hidden="true" />
    </article>
  );
}
