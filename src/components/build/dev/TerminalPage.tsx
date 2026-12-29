'use client';

/**
 * Terminal page — a real terminal client, or an honest blocker.
 *
 * Every state here is driven by something measured. The bridge status comes
 * from `/api/build/bridge/status`, which reports only what the bridge answered.
 * The session lifecycle comes from `TerminalTransport`, which timestamps each
 * stage and counts its own bytes. Nothing renders a value it did not observe:
 * latency reads UNMEASURED until a ping/pong pair completes, and the profile
 * picker lists only the profiles the handshake reported.
 *
 * xterm loads inside an effect, never at module scope, so server rendering never
 * touches the DOM or canvas. If the import fails the page reports that instead
 * of a blank panel.
 *
 * Accessibility: Esc does not leave the terminal — a visible LEAVE TERMINAL
 * control (`Ctrl+Shift+Esc` while focused) moves focus out. Status changes are
 * announced through a polite live region; terminal output itself is not, which
 * would be unusable.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { DevEmpty, DevPanel } from './DevUI';
import { BuildStage } from './BuildStage';
import { RuntimeHero } from './RuntimeHero';
import { bridgeStatus } from './bridge-status';
import { useBuildSession } from '../workspace/BuildSession';
import {
  TerminalTransport,
  type TerminalExit,
  type TerminalSessionInfo,
  type TerminalStage,
  type TerminalStats,
  type TerminalTimings,
} from '@/lib/build/terminal-transport';
import type { BridgeProfile, Handshake, ShellProfile } from '@/lib/build/bridge-protocol';
import { readKnouxColor } from '@/lib/knoux-runtime-colors';

function readTerminalTheme() {
  return {
    background: readKnouxColor('--bg-0'),
    foreground: readKnouxColor('--text-1'),
    cursor: readKnouxColor('--brand'),
  };
}

type BridgeState =
  | { kind: 'checking' }
  /**
   * `authRequired` is kept separate from `blocker` because the two demand
   * different things from the visitor. A refusal to identify the caller (401)
   * is resolved by signing in; an unpaired, unconfigured or unreachable bridge
   * is resolved by pairing it. Sending someone to the pairing screen when what
   * they actually need is a session produces a loop they cannot escape, and
   * pairing is a privileged action an anonymous visitor must never be offered.
   */
  | { kind: 'unavailable'; blocker: string; authRequired?: boolean }
  | { kind: 'ready'; handshake: Handshake };

/**
 * Shown when the workspace guard could not identify the caller. It names the
 * remedy and nothing else — no ticket, bridge id, fingerprint or endpoint
 * detail reaches this branch, because the guard's refusal carries none.
 */
const SIGN_IN_REQUIRED = 'Sign in to use the terminal. This workspace needs an identified account.';

/**
 * Shown to an anonymous reader without asking the status route: the guard
 * would answer 401, and the page already knows the caller is unidentified.
 */
const SIGNED_OUT_BRIDGE: BridgeState = { kind: 'unavailable', blocker: SIGN_IN_REQUIRED, authRequired: true };

/** A sign-in link carries this page so the visitor returns here afterwards. */
const SIGN_IN_HREF = '/login?next=%2Fbuild%2Fterminal';

const BACKOFF_LABEL: Record<number, string> = {
  0: '1S',
  1: '2S',
  2: '4S',
  3: '8S',
};

function backoffLabel(attempt: number): string {
  return BACKOFF_LABEL[attempt] ?? '15S';
}

function formatLatency(ms: number | null): string {
  return ms === null ? 'UNMEASURED' : `${ms}MS`;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n}B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)}KB`;
  return `${(n / 1024 / 1024).toFixed(1)}MB`;
}

function formatTime(at: number | null): string {
  if (at === null) return '—';
  return new Date(at).toLocaleTimeString();
}

export function TerminalPage() {
  const buildSession = useBuildSession();
  const [bridgeState, setBridge] = useState<BridgeState>({ kind: 'checking' });
  const bridge: BridgeState = buildSession.authenticated ? bridgeState : SIGNED_OUT_BRIDGE;
  const [profile, setProfile] = useState<ShellProfile | ''>('');
  const [cwd, setCwd] = useState('');
  const [stage, setStage] = useState<TerminalStage>('idle');
  const [session, setSession] = useState<TerminalSessionInfo | null>(null);
  const [exit, setExit] = useState<TerminalExit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<TerminalStats | null>(null);
  const [timings, setTimings] = useState<TerminalTimings | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [findQuery, setFindQuery] = useState('');
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  const mountedRef = useRef(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const transportRef = useRef<TerminalTransport | null>(null);
  const termRef = useRef<{ write: (d: string) => void; dispose: () => void } | null>(null);
  const themeRef = useRef<(() => void) | null>(null);
  const fitRef = useRef<{ fit: () => void; proposeDimensions: () => { cols: number; rows: number } | undefined } | null>(null);
  const searchRef = useRef<{ findNext: (q: string) => boolean; findPrevious: (q: string) => boolean } | null>(null);
  const statsTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Bridge status is measured once on mount. The status route reports only what
  // the bridge answered to this request — never an assumed-online state.
  useEffect(() => {
    /* An anonymous reader has no bridge: the status route would answer 401.
       The status is derived from the server-proven session instead of firing
       that request. */
    if (!buildSession.authenticated) return;
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch('/api/build/bridge/status', { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
        const body = bridgeStatus(response.status, await response.json().catch(() => null));
        if (cancelled) return;
        // A 401 is only ever the guard refusing an unidentified caller. It is
        // reported before the body is trusted, so a 401 carrying a stale or
        // optimistic payload still resolves to "sign in" rather than to a
        // connected-looking terminal.
        if (!response.ok && response.status === 401) {
          setBridge({ kind: 'unavailable', blocker: SIGN_IN_REQUIRED, authRequired: true });
          return;
        }
        if (body.reachable && body.handshake) {
          setBridge({ kind: 'ready', handshake: body.handshake });
          const first = body.handshake.profiles[0];
          if (first) setProfile(first.id);
          // Empty means the bridge's own trusted workspace root. Sending an
          // absolute path would be refused by the ticket validator and would
          // publish the bridge host's directory layout to the server on every
          // request, so the client never proposes a root at all.
          setCwd('');
        } else {
          setBridge({
            kind: 'unavailable',
            blocker: body.blocker ?? body.message ?? 'The bridge did not answer. It is not paired or not running.',
          });
        }
      } catch {
        if (!cancelled) {
          setBridge({ kind: 'unavailable', blocker: 'The bridge status could not be read.' });
        }
      }
    })();
    return () => { cancelled = true; };
  }, [buildSession.authenticated]);

  const refreshStats = useCallback(() => {
    const transport = transportRef.current;
    if (!transport) return;
    setStats(transport.measuredStats);
    setTimings(transport.measuredTimings);
  }, []);

  const stopStatsPoll = useCallback(() => {
    if (statsTimer.current !== null) {
      clearInterval(statsTimer.current);
      statsTimer.current = null;
    }
  }, []);

  // Tear down everything on unmount: the socket, the timers, the terminal.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopStatsPoll();
      transportRef.current?.close();
      termRef.current?.dispose();
      transportRef.current = null;
      termRef.current = null;
      themeRef.current = null;
    };
  }, [stopStatsPoll]);

  useEffect(() => {
    const sync = () => themeRef.current?.();
    const observer = new MutationObserver(sync);
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    scheme.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      scheme.removeEventListener('change', sync);
    };
  }, []);

  const openSession = useCallback(async () => {
    if (bridge.kind !== 'ready' || openingRef.current) return;
    openingRef.current = true;
    setOpening(true);
    setError(null);
    setExit(null);

    try {
    const mount = containerRef.current;
    if (!mount) {
      setError('The terminal container is not mounted.');
      return;
    }

    // Load xterm on demand. A failed import is a reported failure, not a blank.
    if (!termRef.current) {
      try {
        const [{ Terminal }, { FitAddon }, { WebLinksAddon }, { SearchAddon }] = await Promise.all([
          import('@xterm/xterm'),
          import('@xterm/addon-fit'),
          import('@xterm/addon-web-links'),
          import('@xterm/addon-search'),
        ]);
        if (!mountedRef.current) return;
        const term = new Terminal({
          cursorBlink: true,
          fontFamily: 'ui-monospace, "Cascadia Mono", Consolas, monospace',
          fontSize: 13,
          theme: readTerminalTheme(),
        });
        const fit = new FitAddon();
        const links = new WebLinksAddon();
        const search = new SearchAddon();
        term.loadAddon(fit);
        term.loadAddon(links);
        term.loadAddon(search);
        term.open(mount);
        termRef.current = term;
        themeRef.current = () => { term.options.theme = readTerminalTheme(); };
        fitRef.current = fit;
        searchRef.current = search;

        term.onData((data) => {
          transportRef.current?.write(data);
          refreshStats();
        });
      } catch {
        setLoadError('The terminal renderer could not be loaded.');
        return;
      }
    }

    if (!transportRef.current) {
      transportRef.current = new TerminalTransport(
        {
          onOutput: (data) => termRef.current?.write(data),
          onStage: (next) => {
            setStage(next);
            refreshStats();
          },
          onSession: (info) => {
            setSession(info);
            refreshStats();
          },
          onExit: (result) => {
            setExit(result);
            refreshStats();
          },
          onError: (_code, message) => setError(message),
        },
        { createSocket: (url) => new WebSocket(url) },
      );
    }

    const fit = fitRef.current;
    let cols = 80;
    let rows = 24;
    try {
      fit?.fit();
      const dims = fit?.proposeDimensions();
      if (dims) {
        cols = dims.cols;
        rows = dims.rows;
      }
    } catch { /* the bridge default geometry applies */ }

    await transportRef.current.open({
      ...(profile ? { profile } : {}),
      ...(cwd.trim() ? { cwd: cwd.trim() } : {}),
      cols,
      rows,
    });
    if (!mountedRef.current) return;
    refreshStats();

    stopStatsPoll();
    statsTimer.current = setInterval(refreshStats, 1000);
    } finally {
      openingRef.current = false;
      if (mountedRef.current) setOpening(false);
    }
  }, [bridge, profile, cwd, refreshStats, stopStatsPoll]);

  const closeSession = useCallback(() => {
    transportRef.current?.close();
    stopStatsPoll();
    refreshStats();
  }, [refreshStats, stopStatsPoll]);

  const reopen = useCallback(() => {
    setExit(null);
    setError(null);
    void openSession();
  }, [openSession]);

  const clearTerminal = useCallback(() => {
    // xterm has no public clear-to-state API that preserves scrollback accounting;
    // writing the reset sequence is what a real terminal does.
    termRef.current?.write('\x1bc');
  }, []);

  const copySelection = useCallback(async () => {
    try {
      const selection = (termRef.current as unknown as { getSelection?: () => string } | null)?.getSelection?.() ?? '';
      if (!selection) return;
      await navigator.clipboard.writeText(selection);
    } catch {
      setError('The selection could not reach the clipboard.');
    }
  }, []);

  const leaveTerminal = useCallback(() => {
    // Esc must not drop focus into the void. This moves it to a real control.
    document.getElementById('terminal-leave-target')?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.ctrlKey && event.shiftKey && event.code === 'Escape') {
        event.preventDefault();
        leaveTerminal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leaveTerminal]);

  // Keep the PTY geometry matched to the panel.
  useEffect(() => {
    if (stage !== 'live') return;
    const onResize = (): void => {
      try {
        fitRef.current?.fit();
        const dims = fitRef.current?.proposeDimensions();
        if (dims) transportRef.current?.resize(dims.cols, dims.rows);
      } catch { /* a failed fit leaves the current geometry in place */ }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [stage]);

  const handshake = bridge.kind === 'ready' ? bridge.handshake : null;
  const profiles: BridgeProfile[] = handshake?.profiles ?? [];
  const live = stage === 'live';
  const busy = stage === 'requesting-ticket' || stage === 'connecting' || stage === 'reconnecting';

  return (
    <div className="dev-route dev-route--wide dev-route--runtime">
      <BuildStage variant="runtime" className="knoux-stage--runtime">
      <RuntimeHero
        compact
        active="terminal"
        sessionLive={live}
        bridgeLine={
          bridge.kind === 'checking' ? { text: 'measuring bridge…', tone: 'comment' }
          : bridge.kind === 'ready' ? { text: 'bridge ready', tone: 'ok' }
          : bridge.authRequired ? { text: 'sign in required — identified account needed', tone: 'warn' }
          : { text: 'bridge unavailable — pair a trusted bridge', tone: 'warn' }
        }
      />
      <div className="dev-route__grid dev-route__grid--session">
        <DevPanel title="Session">
          <div className={`dev-console dev-console--terminal ${live ? '' : 'dev-console--blocked'}`}>
            <div className="dev-console__bar">
              <span>TERMINAL / SESSION</span>
              <span aria-live="polite">
                {live && session ? `PID ${session.pid}` : stage.toUpperCase()}
              </span>
            </div>

            {bridge.kind === 'checking' && (
              <DevEmpty title="MEASURING…" body="Asking the bridge whether it is there." />
            )}

            {bridge.kind === 'unavailable' && (
              <>
                <DevEmpty
                  title={bridge.authRequired ? 'SIGN IN REQUIRED' : 'BRIDGE UNAVAILABLE'}
                  body={bridge.blocker}
                />
                {/* The remedy matches the refusal: an unidentified caller is sent
                    to sign in, never to the pairing form. Pairing mints a trusted
                    local command channel and is not offered without a session. */}
                <p className="dev-note">
                  <Link href={bridge.authRequired ? SIGN_IN_HREF : '/build/settings'}>
                    {bridge.authRequired ? 'SIGN IN TO CONNECT ↗' : 'PAIR TRUSTED BRIDGE ↗'}
                  </Link>
                </p>
              </>
            )}

            {bridge.kind === 'ready' && (stage === 'idle' || stage === 'closed' || stage === 'failed') && (
              <div className="dev-terminal-setup">
                {error && <p className="dev-error" role="alert">{error}</p>}
                <label className="dev-field">
                  <span>PROFILE</span>
                  <select
                    value={profile}
                    onChange={(event) => setProfile(event.target.value as ShellProfile | '')}
                    aria-label="Shell profile"
                  >
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} · {p.version}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="dev-field">
                  <span>WORKING DIRECTORY</span>
                  <input
                    type="text"
                    value={cwd}
                    onChange={(event) => setCwd(event.target.value)}
                    placeholder={handshake?.root ?? ''}
                    aria-label="Working directory, relative to the bridge root"
                    spellCheck={false}
                  />
                </label>
                <p className="dev-note">
                  Only the profiles this bridge measured are offered. The directory must stay
                  inside the bridge root; anything else is refused.
                </p>
                <button type="button" className="dev-button" disabled={opening} onClick={() => void openSession()}>
                  {opening ? 'LOADING TERMINAL…' : 'OPEN SESSION'}
                </button>
              </div>
            )}

            {busy && (
              <div className="dev-terminal-steps" role="status" aria-live="polite">
                <DevEmpty
                  title={stage === 'reconnecting' ? 'RECONNECTING…' : 'CONNECTING…'}
                  body={stageSteps(timings)}
                />
                {stage === 'reconnecting' && stats && (
                  <p className="dev-note">
                    Attempt {stats.reconnectAttempts + 1} · next backoff {backoffLabel(stats.reconnectAttempts)} · replaying from output seq held.
                  </p>
                )}
              </div>
            )}

                <div
                  ref={containerRef}
                  hidden={!(live || stage === 'reconnecting' || stage === 'exited')}
                  className="dev-terminal-mount"
                  role="application"
                  aria-label="Terminal session. Escape does not leave the terminal; use Leave terminal."
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.code === 'Escape' && !event.ctrlKey && !event.shiftKey) {
                      event.stopPropagation();
                    }
                  }}
                />
            {(live || stage === 'reconnecting' || stage === 'exited') && (
              <>
                <div className="dev-terminal-toolbar" role="toolbar" aria-label="Terminal controls">
                  <span>{session ? `${session.profile} · ${session.cwd} · PID ${session.pid}` : '—'}</span>
                  <span title={stats?.latencyMs === null ? 'No ping/pong pair has completed yet' : 'Measured round trip'}>
                    RTT {formatLatency(stats?.latencyMs ?? null)}
                  </span>
                  <button type="button" onClick={clearTerminal} disabled={!live}>CLEAR</button>
                  <button type="button" onClick={() => void copySelection()} disabled={!session}>COPY SELECTION</button>
                  <button
                    type="button"
                    id="terminal-leave-target"
                    onClick={leaveTerminal}
                    title="Ctrl+Shift+Esc"
                  >
                    LEAVE TERMINAL
                  </button>
                  {live ? (
                    <button type="button" onClick={closeSession}>CLOSE</button>
                  ) : (
                    <button type="button" onClick={reopen} disabled={busy}>
                      {stage === 'exited' ? 'REOPEN' : 'RETRY'}
                    </button>
                  )}
                </div>
                <div className="dev-terminal-find">
                  <input
                    type="search"
                    value={findQuery}
                    onChange={(event) => setFindQuery(event.target.value)}
                    placeholder="Find in terminal"
                    aria-label="Find in terminal output"
                  />
                  <button
                    type="button"
                    disabled={!findQuery}
                    onClick={() => { if (findQuery) searchRef.current?.findNext(findQuery); }}
                  >
                    NEXT
                  </button>
                  <button
                    type="button"
                    disabled={!findQuery}
                    onClick={() => { if (findQuery) searchRef.current?.findPrevious(findQuery); }}
                  >
                    PREV
                  </button>
                </div>
              </>
            )}

            {stage === 'exited' && exit && (
              <p className="dev-note" role="status">
                Session ended · exit {exit.code === null ? '—' : exit.code}
                {exit.signal ? ` · signal ${exit.signal}` : ''} ·{' '}
                {stats ? `${formatBytes(stats.bytesIn)} in / ${formatBytes(stats.bytesOut)} out` : ''}
              </p>
            )}
            {error && (live || stage === 'reconnecting' || stage === 'exited') && (
              <p className="dev-error" role="alert">{error}</p>
            )}
            {loadError && <p className="dev-error" role="alert">{loadError}</p>}
          </div>
        </DevPanel>

        <DevPanel title="Session">
          {session ? (
            <dl className="dev-facts">
              <Fact label="SESSION" value={session.sessionId.slice(0, 8)} />
              <Fact label="PROFILE" value={session.profile} />
              <Fact label="PID" value={String(session.pid)} />
              <Fact label="STARTED" value={formatTime(timings?.readyAt ?? null)} />
              <Fact label="BYTES IN" value={stats ? formatBytes(stats.bytesIn) : '—'} />
              <Fact label="BYTES OUT" value={stats ? formatBytes(stats.bytesOut) : '—'} />
            </dl>
          ) : (
            <DevEmpty title="NO SESSION" body="Open a session to see measured session facts." />
          )}
        </DevPanel>

        <DevPanel title="Host">
          {handshake ? (
            <dl className="dev-facts">
              <Fact label="HOST" value={handshake.hostname} />
              <Fact label="OS" value={`${handshake.platform} ${handshake.arch}`} />
              <Fact label="USER" value={`${handshake.user}${handshake.elevated ? ' · ELEVATED' : ''}`} />
              <Fact label="MEASURED" value={handshake.measuredAt} />
            </dl>
          ) : (
            <DevEmpty title="NO HOST" body="Pair a bridge to see measured host facts." />
          )}
        </DevPanel>
      </div>
      </BuildStage>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="dev-facts__row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** The connecting steps with what was actually measured for each. */
function stageSteps(timings: TerminalTimings | null): string {
  if (!timings?.ticketRequestedAt) return 'Starting…';
  const parts = [`ticket requested ${formatTime(timings.ticketRequestedAt)}`];
  if (timings.ticketReceivedAt) parts.push(`received ${formatTime(timings.ticketReceivedAt)}`);
  if (timings.connectingAt) parts.push(`connecting ${formatTime(timings.connectingAt)}`);
  if (timings.readyAt) parts.push(`ready ${formatTime(timings.readyAt)}`);
  return `REQUESTING TICKET → CONNECTING → READY · ${parts.join(' · ')}`;
}
