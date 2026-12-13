import Link from 'next/link';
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
    <article className={styles.card}>
      <div className={styles.cardArt}>
        <Artwork asset={art} monogram={monogram(name)} label={category} icon="layout" />
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardTop}>
          <span className={styles.cardKicker}>{category}</span>
          <span className={styles.tag}>v{version}</span>
        </div>
        <Heading className={styles.cardTitle}>{name}</Heading>
        <p className={styles.cardText}>{technologies.slice(0, 4).join(' · ') || 'No technology list recorded in the manifest.'}</p>
        <div className={styles.cardFoot}>
          <span className={styles.cardMeta}>{meta}</span>
          <Link className={styles.cardLink} href={`/build/market/templates/${slug}`}>
            Open <MgIcon name="arrow" size={12} />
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
  readonly version: string;
  readonly summary: string;
  readonly capabilities: readonly string[];
  readonly providerRequired: boolean;
  readonly art: MarketAsset | null;
};

export function AgentCard({ slug, displayName, roleLabel, version, summary, capabilities, providerRequired, art }: AgentCardProps) {
  return (
    <article className={`${styles.card} ${styles.agentCard}`}>
      <div className={`${styles.cardArt} ${styles.agentArt}`}>
        <Artwork asset={art} monogram={monogram(displayName)} label={roleLabel} icon="bot" />
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardTop}>
          <span className={styles.agentRole}>{roleLabel}</span>
          <span className={styles.tag}>v{version}</span>
        </div>
        <h3 className={styles.cardTitle}>{displayName}</h3>
        <p className={styles.cardText}>{summary}</p>
        <div className={styles.tags}>
          {capabilities.slice(0, 3).map((capability) => (
            <span key={capability} className={styles.tag}>{capability.replaceAll('_', ' ')}</span>
          ))}
          {capabilities.length > 3 ? <span className={styles.tag}>+{capabilities.length - 3}</span> : null}
        </div>
        <div className={styles.cardFoot}>
          <span className={styles.cardMeta}>{providerRequired ? 'Provider required' : 'No provider'}</span>
          <Link className={styles.cardLink} href={`/build/agents/${slug}`}>
            Profile <MgIcon name="arrow" size={12} />
          </Link>
        </div>
      </div>
    </article>
  );
}