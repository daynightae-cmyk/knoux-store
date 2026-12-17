'use client';

/**
 * KNOUX Boot Signature — first-load signature page for the Build workspace.
 *
 * Not a generic spinner. It is a single, unrepeatable arrival mark drawn only
 * in CSS/SVG: a raised central orb carrying the KNOUX identity, a one-line
 * purpose, honest measurement state read from the workspace, and three real
 * doors (Engineering / Terminal / PowerShell). Nothing is invented; measured
 * state reads UNKNOWN / UNMEASURED where the workspace has no measurement.
 *
 * This component is intentionally NOT wired to a route yet. The agent picking
 * up the audit prompt decides the route mount point and removes it from here
 * once the boot transitions into the shell.
 */
import Link from 'next/link';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import s from './signature-boot.module.css';

const DOORS = [
  { id: 'engineering', label: 'Engineering', href: '/build/engineering', icon: 'm12 3 9 5-9 5-9-5Z M3 13l9 5 9-5 M3 17l9 5 9-5' },
  { id: 'terminal', label: 'Terminal', href: '/build/terminal', icon: 'M4 6l5 6-5 6M12 18h8' },
  { id: 'powershell', label: 'PowerShell', href: '/build/powershell', icon: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z M8 9l3 3-3 3M13 15h3' },
] as const;

export function SignatureBoot({ compact = false }: { compact?: boolean } = {}) {
  const { state } = useBuildWorkspace();

  return (
    <header className={`${s.scene} ${compact ? s.compact : ''}`} data-boot="signature">
      {/* Measured center orb — never simulated. */}
      <div className={s.orb} aria-hidden="true">
        <span className={s.orbCore} aria-hidden="true" />
        <span className={s.orbRing} aria-hidden="true" />
        <span className={s.orbFlare} aria-hidden="true" />
        <span className={s.orbMark} aria-hidden="true">K</span>
      </div>

      <div className={s.content}>
        <p className={s.brand}><i aria-hidden="true" /> KNOUX <span>STORE</span></p>
        <h1 className={s.title}>Enter the Build Workspace</h1>
        <p className={s.lede}>Connect, orchestrate, and route AI and compute providers across your workspace.</p>

        <div className={s.statePanel} aria-label="Build workspace measurement">
          <ol>
            <li><span className={s.comment}># KNOUX Build Boot — measured state</span></li>
            <li><span>source <strong>{state.git?.headSha ? state.git.headSha.slice(0, 12) : 'UNKNOWN'}</strong></span></li>
            <li><span>bridge <strong>{state.adapter?.environment ? state.adapter.environment.toUpperCase() : 'UNKNOWN'}</strong></span></li>
            <li><span>&gt;_ <strong>{state.terminal.sessions.length ? `${state.terminal.sessions.length} session${state.terminal.sessions.length === 1 ? '' : 's'}` : 'no session'}</strong> <i className={s.cursor} aria-hidden="true" /></span></li>
          </ol>
          <p className={s.stateNote}>{state.projectRef === null ? 'Workspace not yet claimed.' : 'Ready to enter.'}</p>
        </div>

        <nav className={s.doors} aria-label="Build surfaces" role="navigation">
          {DOORS.map((door) => (
            <Link
              key={door.id}
              href={door.href}
              className={s.door}
              aria-current={door.id === 'terminal' ? 'page' : undefined}
              aria-label={door.label}
              {...(state.projectRef === null ? { 'aria-disabled': 'true' } : {})}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={door.icon} /></svg>
              {door.label}
            </Link>
          ))}
        </nav>

        <p className={s.hint}>{compact ? 'KNOUX Build • Terminal • PowerShell • Bridge' : 'KNOUX Build — Terminal • PowerShell • Bridge'}</p>
      </div>

      {/* Decorative rings only — aria-hidden, no controls or text inside. */}
      <svg className={s.rings} viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke="var(--brand)" strokeWidth="1.1">
          <ellipse cx="600" cy="180" rx="560" ry="100" opacity=".45" />
          <ellipse cx="600" cy="200" rx="380" ry="60" opacity=".35" transform="rotate(-3 600 200)" />
        </g>
        {[[140, 150], [420, 110], [780, 110], [1060, 150], [300, 240], [900, 240]].map(([x, y]) => (
          <g key={`${x}-${y}`}><circle cx={x} cy={y} r="4.5" fill="var(--brand)" opacity=".85" /><circle cx={x} cy={y} r="2" fill="var(--text-1)" /></g>
        ))}
      </svg>
      <div className={s.limb} aria-hidden="true" />
    </header>
  );
}
