'use client';

/**
 * K-CORE IGNITION — The KNOUX arrival
 *
 * A precise central K mark activated by a fine golden signal, surrounded by a
 * restrained violet neural halo. The animation resolves directly into the
 * actual Build interface without a centered horizontal wordmark.
 */
import { useEffect, useRef, useState } from 'react';
import { KnouxLivingSignature } from './KnouxLivingSignature';
import styles from './kcore-boot.module.css';

const SESSION_KEY = 'knoux-build-boot';
const HOLD_MS = 1800;
const RELEASE_MS = 600;

export function KCoreBoot({ replay = false }: { replay?: boolean }) {
  const overlay = useRef<HTMLDivElement>(null);
  const finishGate = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<'igniting' | 'connecting' | 'opening'>('igniting');
  const replayOnMount = useRef(replay);

  useEffect(() => {
    const element = overlay.current;
    const root = document.documentElement;
    
    if (replayOnMount.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.dataset.buildBoot = 'armed';
    }
    if (!element || root.dataset.buildBoot !== 'armed') return;

    let cancelled = false;
    let finished = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => { if (!cancelled) fn(); }, ms);
      timers.push(id);
    };

    finishGate.current = () => {
      if (finished) return;
      finished = true;
      // Removing the armed attribute activates the permanent CSS visibility
      // guard. Keep is-leaving mounted as well so the released overlay cannot
      // become opaque again during the same visit.
      delete root.dataset.buildBoot;
    };

    later(() => setPhase('connecting'), 600);
    later(() => setPhase('opening'), 1200);

    const release = () => {
      if (cancelled) return;
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
      try {
        window.sessionStorage.setItem(SESSION_KEY, 'seen');
      } catch {
        // Storage blocked - continue anyway
      }
      element.classList.add(styles['is-leaving']);
      window.setTimeout(() => finishGate.current?.(), RELEASE_MS);
      document.removeEventListener('keydown', onKey);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      release();
    };

    document.addEventListener('keydown', onKey);
    later(release, HOLD_MS);

    return () => {
      cancelled = true;
      finishGate.current = null;
      for (const id of timers) window.clearTimeout(id);
      document.removeEventListener('keydown', onKey);
      if (root.dataset.buildBoot === 'armed') {
        delete root.dataset.buildBoot;
        try {
          window.sessionStorage.setItem(SESSION_KEY, 'seen');
        } catch {
          // Storage blocked
        }
      }
    };
  }, []);

  return (
    <div 
      className={styles['kcore-boot']} 
      ref={overlay} 
      aria-hidden="true" 
      data-boot 
      data-phase={phase}
    >
      {/* Neural halo */}
      <div className={styles['kcore-halo']} />
      
      {/* Connection points */}
      <div className={styles['kcore-connections']}>
        <span className={styles['kcore-connection']} style={{ top: '20%', left: '20%' }} />
        <span className={styles['kcore-connection']} style={{ top: '20%', right: '20%' }} />
        <span className={styles['kcore-connection']} style={{ bottom: '20%', left: '20%' }} />
        <span className={styles['kcore-connection']} style={{ bottom: '20%', right: '20%' }} />
        <span className={styles['kcore-connection']} style={{ top: '50%', left: '10%' }} />
        <span className={styles['kcore-connection']} style={{ top: '50%', right: '10%' }} />
      </div>
      
      {/* Central K mark */}
      <div className={styles['kcore-mark']}>
        <KnouxLivingSignature variant="boot" state="forming" />
        
        {/* Golden signal activation */}
        <svg className={styles['kcore-signal']} viewBox="0 0 200 200">
          <defs>
            <linearGradient id="kcore-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--signal-amber)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--signal-amber)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--signal-amber)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle 
            cx="100" 
            cy="100" 
            r="80" 
            fill="none" 
            stroke="url(#kcore-gradient)" 
            strokeWidth="2"
            className={styles['kcore-signal-ring']}
          />
        </svg>
      </div>
      
      {/* Minimal label */}
      <div className={styles['kcore-label']}>
        <span className={styles['kcore-label-text']}>KNOUX BUILD</span>
      </div>
    </div>
  );
}
