'use client';

/**
 * ProviderGlyph — the KNOUX identity mark for one provider.
 *
 * Every provider gets its own mark, but it is never presented as the
 * provider's official logo: the shape, ring count, rotation and accent are a
 * deterministic function of the real provider id + name (same provider, same
 * mark on every view), drawn only from the canonical KNOUX palette tokens.
 * The initials are the provider's own name, not invented artwork.
 */
import { useId } from 'react';
import styles from './free-ai-universe.module.css';

function hash(value: string): number {
  let h = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    h ^= value.charCodeAt(index);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** First letters of the first two words, or the first two letters of one word. */
function initialsOf(name: string): string {
  const words = name.split(/[^A-Za-z0-9\u0600-\u06FF]+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  const single = words[0] ?? '?';
  return single.slice(0, 2).replace(/^\w/, (letter) => letter.toUpperCase());
}

const SHAPES = ['orbit', 'blade', 'prism', 'halo', 'spark', 'gate'] as const;
const ACCENTS = ['var(--brand)', 'var(--gold)', 'var(--knoux-8)'] as const;

export function ProviderGlyph({ id, name, size = 40 }: Readonly<{ id: string; name: string; size?: number }>) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const seed = hash(`${id}:${name}`);
  const shape = SHAPES[seed % SHAPES.length];
  const accent = ACCENTS[(seed >>> 3) % ACCENTS.length];
  const spin = (seed >>> 6) % 360;
  const rings = 1 + ((seed >>> 9) % 3);
  const initials = initialsOf(name);

  return <span className={styles.providerGlyph} style={{ width: size, height: size }}>
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`pg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={accent} stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--knoux-8)" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" className={styles.glyphFrame} />
      {Array.from({ length: rings }, (_, index) => <circle
        key={index}
        cx="32" cy="32" r={24 - index * 4.5}
        className={styles.glyphRing}
        stroke={`url(#pg-${uid})`}
        strokeDasharray={index % 2 ? '3 5' : undefined}
        transform={`rotate(${spin + index * 26} 32 32)`}
      />)}
      {shape === 'orbit' ? <ellipse cx="32" cy="32" rx="20" ry="8.5" className={styles.glyphShape} stroke={accent} transform={`rotate(${spin} 32 32)`} /> : null}
      {shape === 'blade' ? <path d="M32 14 L44 38 L32 32 L20 38 Z" className={styles.glyphShape} stroke={accent} transform={`rotate(${spin % 40 - 20} 32 32)`} /> : null}
      {shape === 'prism' ? <path d="M32 13 L48 23 V41 L32 51 L16 41 V23 Z" className={styles.glyphShape} stroke={accent} /> : null}
      {shape === 'halo' ? <path d="M12 36 A20 20 0 0 1 52 36" className={styles.glyphShape} stroke={accent} transform={`rotate(${spin} 32 32)`} /> : null}
      {shape === 'spark' ? <path d="M32 12 L36 28 L52 32 L36 36 L32 52 L28 36 L12 32 L28 28 Z" className={styles.glyphShape} stroke={accent} /> : null}
      {shape === 'gate' ? <path d="M18 22 V18 H26 M46 22 V18 H38 M18 42 V46 H26 M46 42 V46 H38" className={styles.glyphShape} stroke={accent} /> : null}
      <text x="32" y="37" textAnchor="middle" className={styles.glyphInitials}>{initials}</text>
    </svg>
  </span>;
}
