'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { siteDirection } from '@/lib/i18n/languages';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { worldForPath, type WorldEntry } from './registry';
import styles from './worlds.module.css';

/**
 * WorldGate — the crossing gate between worlds (Worlds brief §5).
 *
 * A short, skippable crossing that carries the colour and the word of the world
 * being entered. It only plays on client-side navigation between two different
 * worlds; the first load is never covered, and reduced motion skips it.
 *
 * The gate is `pointer-events: none` and `aria-hidden`: it can never intercept
 * a click or stand in the accessibility tree. Any key, wheel or touch skips it
 * immediately and it dismisses itself after 620ms regardless.
 */
const HINT: Record<string, string> = {
  en: 'Scroll or press any key to skip',
  ar: 'مرّر أو اضغط أي زر للتخطي',
  ur: 'اسکرول کریں یا کوئی بھی کلید دبائیں',
};

function subscribeMotion(onChange: () => void): () => void {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function readMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function serverMotion(): boolean {
  return false;
}

type Gate = { entry: WorldEntry; path: string };

export function WorldGate() {
  const pathname = usePathname() ?? '/';
  const language = useSiteLanguage();
  const reduced = useSyncExternalStore(subscribeMotion, readMotion, serverMotion);
  const [seenPath, setSeenPath] = useState(pathname);
  const [gate, setGate] = useState<Gate | null>(null);

  // Navigation is derived during render — React's documented "adjust state
  // when a prop changes" pattern — so showing the gate never waits for an
  // effect and never calls setState synchronously inside one. The first load
  // has `seenPath === pathname` and therefore no gate.
  if (seenPath !== pathname) {
    const from = worldForPath(seenPath);
    const to = worldForPath(pathname);
    setSeenPath(pathname);
    setGate(!reduced && to && from?.id !== to.id ? { entry: to, path: pathname } : null);
  }

  useEffect(() => {
    if (!gate) return;
    let closed = false;
    const dismiss = () => {
      if (closed) return;
      closed = true;
      setGate(null);
    };
    const timer = window.setTimeout(dismiss, 620);
    window.addEventListener('keydown', dismiss);
    window.addEventListener('wheel', dismiss, { passive: true });
    window.addEventListener('touchstart', dismiss, { passive: true });
    return () => {
      closed = true;
      window.clearTimeout(timer);
      window.removeEventListener('keydown', dismiss);
      window.removeEventListener('wheel', dismiss);
      window.removeEventListener('touchstart', dismiss);
    };
  }, [gate]);

  if (!gate) return null;
  const { entry } = gate;
  const direction = siteDirection(language);

  return (
    <div
      key={gate.path}
      className={styles.gate}
      data-world-gate={entry.id}
      aria-hidden="true"
      style={{ '--gate-accent': entry.accent } as React.CSSProperties}
    >
      <span className={styles.gateVeil} />
      <span className={styles.gateSweep} />
      <span className={styles.gateWord} lang={language} dir={direction}>
        <span className={styles.gateCode}>{entry.code}</span>
        <span className={styles.gateName}>{entry.word[language] ?? entry.word.en}</span>
        <span className={styles.gateHint}>{HINT[language] ?? HINT.en}</span>
      </span>
    </div>
  );
}
