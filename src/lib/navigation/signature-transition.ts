/**
 * Navigation-facing state for the KNOUX signature transition.
 *
 * The App Router has no global routeStart/routeComplete event pair. Links and
 * history provide the intent, while usePathname confirms the committed React
 * destination. This controller joins those two facts without delaying the
 * navigation itself. Every callback is keyed by transition id, so an obsolete
 * request can never finish a newer transition.
 */

export const SIGNATURE_TIMINGS = {
  /** Fast navigations never paint an overlay. */
  revealDelay: 90,
  /** Dark reveal before the first particle is drawn. */
  assemblyLead: 70,
  /** Left-to-right wordmark assembly. */
  assembly: 780,
  /** The assembled identity breathes before a ready destination may reveal. */
  hold: 300,
  /** Particle dispersion and overlay fade. */
  dissolve: 420,
  /** Failure containment only; never used as a loading delay. */
  watchdog: 12_000,
} as const;

export type SignatureTimings = typeof SIGNATURE_TIMINGS;
export type SignaturePhase = 'idle' | 'pending' | 'revealing';

export type SignatureSnapshot = Readonly<{
  id: number;
  phase: SignaturePhase;
  fromPath: string;
  toPath: string;
  startedAt: number;
  visibleAt: number | null;
  destinationReadyAt: number | null;
  revealAt: number | null;
  transitionCount: number;
}>;

const IDLE: SignatureSnapshot = Object.freeze({
  id: 0,
  phase: 'idle',
  fromPath: '',
  toPath: '',
  startedAt: 0,
  visibleAt: null,
  destinationReadyAt: null,
  revealAt: null,
  transitionCount: 0,
});

export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return normalized.length > 1 ? normalized.replace(/\/+$/, '') || '/' : normalized;
}

export function isInternalPageNavigation(current: URL, destination: URL): boolean {
  if (current.origin !== destination.origin) return false;
  if (destination.protocol !== 'http:' && destination.protocol !== 'https:') return false;
  return normalizePathname(current.pathname) !== normalizePathname(destination.pathname);
}

function isBuildSurface(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return path === '/build' || path.startsWith('/build/');
}

/**
 * Build already owns a persistent shell and its approved local route beat.
 * Running a second full-screen sequence for Build-to-Build navigation would be
 * a competing loading system. Entering and leaving Build still use the global
 * signature; the existing local transition remains untouched inside it.
 */
export function shouldUseSignatureTransition(current: URL, destination: URL): boolean {
  if (!isInternalPageNavigation(current, destination)) return false;
  return !(isBuildSurface(current.pathname) && isBuildSurface(destination.pathname));
}

export function destinationPath(destination: URL): string {
  return normalizePathname(destination.pathname);
}

type Listener = () => void;
type ControllerOptions = {
  timings?: Partial<SignatureTimings>;
  now?: () => number;
};

export class GlobalTransitionController {
  private snapshot: SignatureSnapshot = IDLE;
  private listeners = new Set<Listener>();
  private revealDelayTimer: ReturnType<typeof setTimeout> | undefined;
  private revealTimer: ReturnType<typeof setTimeout> | undefined;
  private finishTimer: ReturnType<typeof setTimeout> | undefined;
  private watchdogTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly timings: SignatureTimings;
  private readonly now: () => number;

  constructor(options: ControllerOptions = {}) {
    this.timings = { ...SIGNATURE_TIMINGS, ...options.timings };
    this.now = options.now ?? (() => performance.now());
  }

  getSnapshot = (): SignatureSnapshot => this.snapshot;
  getServerSnapshot = (): SignatureSnapshot => IDLE;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private publish(next: SignatureSnapshot) {
    this.snapshot = next;
    for (const listener of this.listeners) listener();
  }

  private clearTimers() {
    clearTimeout(this.revealDelayTimer);
    clearTimeout(this.revealTimer);
    clearTimeout(this.finishTimer);
    clearTimeout(this.watchdogTimer);
    this.revealDelayTimer = undefined;
    this.revealTimer = undefined;
    this.finishTimer = undefined;
    this.watchdogTimer = undefined;
  }

  /** Records intent. Navigation remains owned by Next.js and is never blocked. */
  begin(current: URL, destination: URL, immediate = false): number {
    if (!shouldUseSignatureTransition(current, destination)) return this.snapshot.id;
    this.clearTimers();
    const startedAt = this.now();
    const id = this.snapshot.id + 1;
    const next: SignatureSnapshot = {
      id,
      phase: 'pending',
      fromPath: destinationPath(current),
      toPath: destinationPath(destination),
      startedAt,
      visibleAt: null,
      destinationReadyAt: null,
      revealAt: null,
      transitionCount: this.snapshot.transitionCount + 1,
    };
    this.publish(next);
    if (immediate) this.present(id);
    else this.revealDelayTimer = setTimeout(() => this.present(id), this.timings.revealDelay);
    this.watchdogTimer = setTimeout(() => this.cancel(id), this.timings.watchdog);
    return id;
  }

  private present(id: number) {
    const state = this.snapshot;
    if (state.id !== id || state.phase !== 'pending' || state.visibleAt !== null) return;
    this.publish({ ...state, visibleAt: this.now() });
  }

  /**
   * Confirms a real pathname commit. A different pathname than the clicked one
   * is accepted so redirects and not-found destinations cannot strand the veil.
   */
  commit(pathname: string, expectedId?: number): void {
    const state = this.snapshot;
    if (state.phase === 'idle' || (expectedId !== undefined && state.id !== expectedId)) return;
    const path = normalizePathname(pathname);
    if (path === state.fromPath) return;
    if (state.destinationReadyAt !== null) return;

    const destinationReadyAt = this.now();
    // Readiness beat the reveal delay: keep the navigation completely clean.
    if (state.visibleAt === null) {
      this.clearTimers();
      this.publish({ ...IDLE, id: state.id, transitionCount: state.transitionCount });
      return;
    }

    clearTimeout(this.watchdogTimer);
    this.publish({ ...state, toPath: path, destinationReadyAt });
    // Readiness may arrive before the wordmark has finished assembling. The
    // destination is never held back: the veil simply completes its 5-phase
    // identity (lead + assembly + one breathing hold) before it dissolves.
    const settleAt = state.visibleAt
      + this.timings.assemblyLead
      + this.timings.assembly
      + this.timings.hold;
    const wait = Math.max(0, settleAt - destinationReadyAt);
    this.revealTimer = setTimeout(() => this.reveal(state.id), wait);
  }

  /**
   * An unannounced programmatic/history commit still gets a short signature.
   * The adapter calls commit after the destination has painted two frames.
   */
  arrive(from: URL, destination: URL): number {
    if (this.snapshot.phase !== 'idle') return this.snapshot.id;
    if (!shouldUseSignatureTransition(from, destination)) return this.snapshot.id;
    return this.begin(from, destination, true);
  }

  private reveal(id: number) {
    const state = this.snapshot;
    if (state.id !== id || state.phase !== 'pending' || state.destinationReadyAt === null) return;
    const revealAt = this.now();
    this.publish({ ...state, phase: 'revealing', revealAt });
    this.finishTimer = setTimeout(() => {
      if (this.snapshot.id !== id) return;
      this.clearTimers();
      this.publish({ ...IDLE, id, transitionCount: state.transitionCount });
    }, this.timings.dissolve);
  }

  /** Cancels obsolete or failed work. An already visible veil dissolves away. */
  cancel(id = this.snapshot.id): void {
    const state = this.snapshot;
    if (state.id !== id || state.phase === 'idle') return;
    this.clearTimers();
    if (state.visibleAt === null) {
      this.publish({ ...IDLE, id, transitionCount: state.transitionCount });
      return;
    }
    const revealAt = this.now();
    this.publish({ ...state, phase: 'revealing', revealAt, destinationReadyAt: state.destinationReadyAt ?? revealAt });
    this.finishTimer = setTimeout(() => {
      if (this.snapshot.id !== id) return;
      this.publish({ ...IDLE, id, transitionCount: state.transitionCount });
    }, this.timings.dissolve);
  }

  dispose(): void {
    // React owns listener unsubscription through useSyncExternalStore. Clearing
    // the timers is the controller's own teardown responsibility.
    this.clearTimers();
  }
}
