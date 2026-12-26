'use client';

/**
 * The KNOUX arrival.
 *
 * A first-visit boot for the Build division: the canonical mark inside two
 * counter-turning orbits, a charging hairline, the wordmark and the division
 * caption, held for one beat and then released as an iris that collapses onto
 * its own horizon line. It is the division's signature, not a progress report
 * — no percentages, no fabricated timings, no invented subsystem states.
 *
 * Care taken here, because a boot is exactly the kind of surface that can ruin
 * a workspace:
 *   - `build/layout.tsx` arms `html[data-build-boot="armed"]` with an inline
 *     script before the first paint, and only for a fresh `/build` arrival
 *     with no remembered intent, once per tab. Without that attribute the
 *     stylesheet keeps this overlay `display:none`, so a deep link, a
 *     returning visitor or a reduced-motion host never sees it;
 *   - it is presentational only: aria-hidden, no focusable descendants and
 *     pointer-events:none, so it can never swallow a click or a Tab stop;
 *   - Escape ends it immediately, and the whole sequence is 1.65s + a 0.5s
 *     release, so it cannot hold the platform hostage;
 *   - timers are cleaned up on unmount, and the session flag is written on
 *     every exit path so the boot can never loop.
 */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { LivingSigil } from './LivingSigil';

const SESSION_KEY = 'knoux-build-boot';
const HOLD_MS = 1650;
const RELEASE_MS = 520;

const PHASES = [
  { at: 0, label: 'KNOUX ORBIT GATE' },
  { at: 520, label: 'BUILD DESTINATIONS' },
  { at: 1120, label: 'ENTERING WORKSPACE' },
] as const;

const GATE_DESTINATIONS = ['APPS', 'ENGINEERING', 'PIPELINE', 'PROVIDERS', 'MODELS'] as const;

function remember() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, 'seen');
  } catch {
    // A blocked storage API must not trap the visitor in a boot loop: the
    // overlay is still released below, it simply may play again next tab.
  }
}

export function BuildBootSequence({ replay = false }: { replay?: boolean }) {
  const overlay = useRef<HTMLDivElement>(null);
  const finishGate = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<string>(PHASES[0].label);
  const [gate, setGate] = useState(false);
  /*
   * `replay` is mount-only by contract: the shell remounts this overlay with a
   * fresh key to replay the arrival, so the value an instance starts with is the
   * value it plays. Reading it through a ref keeps the sequence effect keyed on
   * the mount alone, and stops a later prop change from arming a boot whose
   * timers belong to an effect that will never run again.
   */
  const replayOnMount = useRef(replay);

  useEffect(() => {
    const element = overlay.current;
    const root = document.documentElement;
    /*
     * A replay is armed here rather than by the caller: the shell remounts this
     * component with `replay`, and the previous instance's cleanup runs during
     * that same commit. If the caller armed the attribute first, the outgoing
     * cleanup would read it as an abandoned boot and disarm the new one before
     * it could start. Owning the arm inside the fresh instance removes the race.
     */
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
      delete root.dataset.buildBoot;
      element.classList.remove('is-leaving');
    };

    for (const step of PHASES) later(() => setPhase(step.label), step.at);

    const release = () => {
      if (cancelled) return;
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
      remember();
      setGate(true);
      element.classList.add('is-leaving');
      // The signature owns the aperture callback. This matching fallback keeps
      // Escape/navigation recovery independent of canvas availability; both
      // paths converge on the same idempotent finish above.
      window.setTimeout(() => finishGate.current?.(), RELEASE_MS);
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (event: KeyboardEvent) => {
      // A modal workspace dialog owns Escape while it is open: swallowing the
      // key here would leave a native <dialog open> un-closeable, and its
      // backdrop would then intercept every subsequent click. The boot only
      // dismisses itself when it is the topmost surface.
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
      // Navigating away mid-boot must not leave the attribute armed for the
      // next surface, otherwise the overlay would reappear without a timer.
      if (root.dataset.buildBoot === 'armed') {
        delete root.dataset.buildBoot;
        remember();
      }
    };
  }, []);

  return (
    <div className="dev-boot" ref={overlay} aria-hidden="true" data-boot data-arrival="orbit-gate">
      <div className="dev-boot__stars" />
      <div className="dev-boot__halo" />
      <span className="dev-boot__corner dev-boot__corner--tl" />
      <span className="dev-boot__corner dev-boot__corner--tr" />
      <span className="dev-boot__corner dev-boot__corner--bl" />
      <span className="dev-boot__corner dev-boot__corner--br" />
      <svg className="dev-boot__paths" viewBox="0 0 800 420" fill="none" aria-hidden="true">
        <ellipse cx="400" cy="210" rx="330" ry="116" />
        <ellipse cx="400" cy="210" rx="246" ry="174" />
        <path d="M70 210h660M400 36v348" />
      </svg>
      <div className="dev-boot__destinations" aria-hidden="true">
        {GATE_DESTINATIONS.map((destination, index) => <span key={destination} style={{ '--gate-index': index } as CSSProperties}>{destination}</span>)}
      </div>
      <div className="dev-boot__core">
        <div className="dev-boot__orbit">
          <span className="dev-boot__satellite"><i /></span>
          <span className="dev-boot__mark">
            <LivingSigil context="full-page" state={gate ? 'success' : 'awakening'} label={gate ? 'KNOuX arrival complete' : 'KNOuX workspace awakening'} onGateEnd={() => finishGate.current?.()} />
          </span>
        </div>
        <span className="dev-boot__word">KNOuX</span>
        <span className="dev-boot__sub">BUILD</span>
        <span className="dev-boot__gate-label">KNOUX ORBIT GATE</span>
        <span className="dev-boot__line"><i /></span>
      </div>
      <div className="dev-boot__meta">
        <span>KN / BUILD — 01</span>
        <span data-boot-phase key={phase}>{phase}</span>
        <span>ESC TO ENTER</span>
      </div>
    </div>
  );
}
