'use client';

import type { ReactNode } from 'react';
import styles from '../free-ai-universe.module.css';
import { OFFER_CLASS_META, VERIFICATION_META } from '@/lib/free-ai-universe/classify';
import type { FreeOfferClass, VerificationState } from '@/lib/free-ai-universe/types';

/**
 * Small presentational atoms shared by the universe views.
 *
 * Every props object is `Readonly`, because a component must not mutate the
 * record it was handed: the catalogue is one object graph shared by five views,
 * and a helper that rewrote its input would be a bug in whichever view rendered
 * second.
 */

/** A decorative orbital mark. It is explicitly not a provider logo or monogram. */
export function OrbitMark({ size = 46 }: Readonly<{ size?: number }>) {
  return <span className={styles.orbitMark} style={{ width: size, height: size }} aria-hidden="true"><i /><i /><b /></span>;
}

export function StatTile({ label, value, hint, accent }: Readonly<{ label: string; value: ReactNode; hint?: string; accent?: boolean }>) {
  return <article className={accent ? styles.statTileAccent : styles.statTile}>
    <span>{label}</span>
    <strong>{value}</strong>
    {hint ? <small title={hint}>{hint}</small> : null}
  </article>;
}

export function OfferChip({ classification }: Readonly<{ classification: FreeOfferClass }>) {
  const meta = OFFER_CLASS_META[classification];
  return <span className={`${styles.chip} ${styles['tone_' + meta.tone]}`}>{meta.label}</span>;
}

export function VerificationChip({ status }: Readonly<{ status: VerificationState }>) {
  const meta = VERIFICATION_META[status];
  return <span className={`${styles.chip} ${styles['tone_' + meta.tone]} ${styles.chipQuiet}`}>{meta.label}</span>;
}

export function ChipRow({ children }: Readonly<{ children: ReactNode }>) {
  return <div className={styles.chipRow}>{children}</div>;
}

export function SearchInput({ value, onChange, placeholder }: Readonly<{ value: string; onChange: (value: string) => void; placeholder: string }>) {
  return <label className={styles.searchField}>
    <span className={styles.searchGlyph} aria-hidden="true">⌕</span>
    <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
    <kbd aria-hidden="true">⌘ K</kbd>
  </label>;
}

/** A bounded sparkline drawn only from real measured points. */
export function Sparkline({ points, label }: Readonly<{ points: number[]; label: string }>) {
  if (points.length < 2) return <div className={styles.sparkEmpty} role="img" aria-label={`${label}: not enough measured data`}>Not enough measured data</div>;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${(index / (points.length - 1)) * 100} ${30 - ((point - min) / range) * 26}`).join(' ');
  return <svg className={styles.spark} viewBox="0 0 100 32" role="img" aria-label={label} preserveAspectRatio="none"><path d={path} fill="none" stroke="var(--brand)" strokeWidth="1.5" /></svg>;
}

export function Breadcrumb({ trail }: Readonly<{ trail: string[] }>) {
  const last = trail.at(-1);
  return <nav className={styles.breadcrumb} aria-label="Breadcrumb">
    <span aria-hidden="true">←</span>
    {trail.map((item) => <span key={item} aria-current={item === last ? 'page' : undefined}>
      {item === last ? null : <em aria-hidden="true">›</em>}
      {item}
    </span>)}
  </nav>;
}
