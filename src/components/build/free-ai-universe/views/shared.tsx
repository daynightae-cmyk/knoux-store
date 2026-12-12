'use client';

import type { ReactNode } from 'react';
import styles from '../free-ai-universe.module.css';
import { OFFER_CLASS_META, VERIFICATION_META } from '@/lib/free-ai-universe/classify';
import type { FreeOfferClass, VerificationState } from '@/lib/free-ai-universe/types';

/** A decorative orbital mark. It is explicitly not a provider logo or monogram. */
export function OrbitMark({ size = 46 }: { size?: number }) {
  return <span className={styles.orbitMark} style={{ width: size, height: size }} aria-hidden="true"><i /><i /><b /></span>;
}

export function StatTile({ label, value, hint, accent }: { label: string; value: ReactNode; hint?: string; accent?: boolean }) {
  return <article className={accent ? styles.statTileAccent : styles.statTile}>
    <span>{label}</span>
    <strong>{value}</strong>
    {hint ? <small>{hint}</small> : null}
  </article>;
}

export function OfferChip({ classification }: { classification: FreeOfferClass }) {
  const meta = OFFER_CLASS_META[classification];
  return <span className={`${styles.chip} ${styles['tone_' + meta.tone]}`}>{meta.label}</span>;
}

export function VerificationChip({ status }: { status: VerificationState }) {
  const meta = VERIFICATION_META[status];
  return <span className={`${styles.chip} ${styles['tone_' + meta.tone]} ${styles.chipQuiet}`}>{meta.label}</span>;
}

export function ChipRow({ children }: { children: ReactNode }) {
  return <div className={styles.chipRow}>{children}</div>;
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <label className={styles.searchField}><span className={styles.searchGlyph} aria-hidden="true">⌕</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /><kbd>⌘ K</kbd></label>;
}

/** A bounded sparkline drawn only from real measured points. */
export function Sparkline({ points, label }: { points: number[]; label: string }) {
  if (points.length < 2) return <div className={styles.sparkEmpty} role="img" aria-label={`${label}: not enough measured data`}>Not enough measured data</div>;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${(index / (points.length - 1)) * 100} ${30 - ((point - min) / range) * 26}`).join(' ');
  return <svg className={styles.spark} viewBox="0 0 100 32" role="img" aria-label={label} preserveAspectRatio="none"><path d={path} fill="none" stroke="#c084fc" strokeWidth="1.5" /></svg>;
}

export function Breadcrumb({ trail }: { trail: string[] }) {
  return <nav className={styles.breadcrumb} aria-label="Breadcrumb"><span aria-hidden="true">←</span>{trail.map((item, index) => <span key={item}>{index > 0 ? <em aria-hidden="true">›</em> : null}{item}</span>)}</nav>;
}
