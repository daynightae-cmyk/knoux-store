'use client';

/** Compact, shared identity for the real Terminal and PowerShell runtime. */
import Link from 'next/link';
import { LivingSigil } from './LivingSigil';
import s from './runtime-hero.module.css';

const DOORS = [
  { id: 'engineering', label: 'Engineering', href: '/build/engineering', icon: 'm12 3 9 5-9 5-9-5Z M3 13l9 5 9-5 M3 17l9 5 9-5' },
  { id: 'terminal', label: 'Terminal', href: '/build/terminal', icon: 'M4 6l5 6-5 6M12 18h8' },
  { id: 'powershell', label: 'PowerShell', href: '/build/powershell', icon: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z M8 9l3 3-3 3M13 15h3' },
] as const;

export function RuntimeHero({ active, bridgeLine, sessionLive, compact = true }: {
  active: 'engineering' | 'terminal' | 'powershell';
  bridgeLine: { text: string; tone: 'ok' | 'warn' | 'comment' };
  sessionLive: boolean;
  /** Retained for route-call compatibility; the runtime is compact by design. */
  compact?: boolean;
}) {
  const surface = active === 'powershell' ? 'PowerShell' : active === 'terminal' ? 'Terminal' : 'Engineering';
  const signatureState = bridgeLine.tone === 'warn' ? 'error' : bridgeLine.tone === 'comment' ? 'initializing' : sessionLive ? 'processing' : 'success';

  return (
    <header className={s.scene} data-compact={compact ? '' : undefined} data-surface={active}>
      <div className={s.identity}>
        <LivingSigil context="indicator" state={signatureState} label={`${surface}: ${sessionLive ? 'session active' : bridgeLine.text}`} />
        <div>
          <p className={s.brand}>KNOUX <span>RUNTIME</span></p>
          <span className={s.signal} data-tone={bridgeLine.tone}>
            <i aria-hidden="true" />{sessionLive ? 'SESSION ACTIVE' : bridgeLine.tone === 'comment' ? 'MEASURING BRIDGE' : bridgeLine.tone === 'ok' ? 'BRIDGE AVAILABLE' : 'RUNTIME BLOCKED'}
          </span>
        </div>
      </div>

      <div className={s.copy}>
        <h1>KNOUX Runtime <span aria-hidden="true">·</span> {surface}</h1>
        <p>
          <span className={s[bridgeLine.tone]}>{bridgeLine.text}</span>
          <span className={s.separator} aria-hidden="true">/</span>
          <span>{sessionLive ? 'Session active — measured transport' : 'No active shell session'}</span>
        </p>
      </div>

      <nav className={s.doors} aria-label="Runtime surfaces">
        {DOORS.map((door) => (
          <Link key={door.id} href={door.href} className={s.door} aria-current={active === door.id ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={door.icon} /></svg>
            <span>{door.label}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
