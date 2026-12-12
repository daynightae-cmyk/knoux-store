import Image from 'next/image';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';
import { MgIcon, type MgIconName } from './icons';

/**
 * Artwork slot.
 *
 * When a real generated asset exists it is rendered. When it does not, the card
 * still gets a deliberate composition — a registry monogram over the section's
 * own light — instead of a broken image or a stand-in stock photo. The fallback
 * names the record honestly, so a card never implies artwork that is absent.
 */
export function Artwork({
  asset,
  monogram,
  label,
  icon = 'package',
  className,
  sizes = '(max-width: 760px) 90vw, 320px',
  priority = false,
}: Readonly<{
  asset: MarketAsset | null;
  monogram: string;
  label: string;
  icon?: MgIconName;
  className?: string;
  sizes?: string;
  priority?: boolean;
}>) {
  if (asset) {
    return (
      <Image
        src={asset.path}
        alt={asset.alt}
        width={asset.width ?? 1200}
        height={asset.height ?? 750}
        sizes={sizes}
        priority={priority}
        className={className}
      />
    );
  }
  return (
    <div className={styles.artFallback} role="img" aria-label={`${label} — registry artwork not generated yet`}>
      <MgIcon name={icon} size={26} />
      <b>{monogram}</b>
      <small>{label}</small>
    </div>
  );
}

export function monogram(...parts: string[]): string {
  const letters = parts
    .join(' ')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
  return letters || 'KN';
}