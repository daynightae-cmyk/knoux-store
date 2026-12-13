import Image from 'next/image';
import type { ReactNode } from 'react';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';

/**
 * The split hero used by every Market and Agents surface: copy on the left,
 * artwork boxed on the right over a clean gradient (matching the approved
 * references, where the art is a compact object rather than a full-bleed
 * backdrop). One badge, one lede, optional real counts, the actions. `compact`
 * tightens the banner on the directory screens without changing the treatment.
 */
export type SectionHeroProps = {
  readonly kicker: string;
  readonly title: ReactNode;
  readonly lede: string;
  readonly stats?: readonly { label: string; value: number }[];
  readonly actions: ReactNode;
  readonly art: MarketAsset | null;
  readonly alt: string;
  readonly compact?: boolean;
};

export function SectionHero({ kicker, title, lede, stats, actions, art, alt, compact = false }: SectionHeroProps) {
  return (
    <section className={`${styles.hero} ${compact ? styles.heroCompact : ''}`}>
      <div className={styles.heroCopy}>
        <span className={styles.heroKicker}><i aria-hidden="true" />{kicker}</span>
        <h1 className={styles.heroTitle}>{title}</h1>
        <p className={styles.heroLede}>{lede}</p>
        {stats?.length ? (
          <ul className={styles.heroStats}>
            {stats.map((stat) => (
              <li key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className={styles.heroActions}>{actions}</div>
      </div>
      <div className={styles.heroArtWrap}>
        {art ? (
          <Image src={art.path} alt={alt} width={art.width ?? 2048} height={art.height ?? 1143} priority sizes="(max-width: 980px) 92vw, 42vw" />
        ) : null}
      </div>
    </section>
  );
}
