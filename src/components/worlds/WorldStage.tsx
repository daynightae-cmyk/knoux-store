'use client';

import {
  Component,
  type ComponentType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import styles from './worlds.module.css';

/**
 * WorldStage — the shared engine for every public world (Worlds brief §5).
 *
 * One stage owns:
 *   - lazy loading: the scene chunk is imported only once the stage is about
 *     to enter the viewport, and never at all when the visitor prefers reduced
 *     motion, has WebGL off, asked for reduced data, or is on a low-core touch
 *     device (they keep the static world, which is complete on its own);
 *   - lifecycle: `active` is true only while the stage is on screen and the
 *     tab is visible, so the scene stops drawing off-screen; unmounting the
 *     stage lets the renderer dispose every GPU resource;
 *   - failure: a boundary and a `webglcontextlost` listener fall back to the
 *     static world, which carries the same facts and the same controls;
 *   - content: children render on top of either backdrop, so the real HTML is
 *     never held inside the canvas.
 */
export type WorldSceneProps = {
  /** True only while the stage is on screen and the tab is visible. */
  active: boolean;
  /** Device pixel ratio cap chosen by the stage. */
  quality: 'high' | 'balanced';
};

export type WorldSceneComponent<P extends object> = ComponentType<P & WorldSceneProps>;
export type WorldSceneLoader<P extends object> = () => Promise<{ default: WorldSceneComponent<P> }>;

type WorldStageProps<P extends object> = {
  scene: WorldSceneLoader<P>;
  sceneProps: P;
  /** Elegant static backdrop. Same world, no canvas, no motion required. */
  fallback: ReactNode;
  /** Accessible name of the stage; the backdrop itself is decorative. */
  label: string;
  className?: string;
  /** Real HTML controls layered over the stage. */
  children?: ReactNode;
};

class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Probe once per page: can this browser actually create a WebGL context? */
function probeWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

type Capability = {
  allowed: boolean;
  quality: WorldSceneProps['quality'];
};

const SERVER_CAPABILITY: Capability = { allowed: false, quality: 'balanced' };
let capabilityCache: Capability | null = null;

/**
 * Whether this browser should mount a WebGL scene at all, and at which pixel
 * ratio cap. Read through `useSyncExternalStore` so the server renders the
 * static world and hydration never calls setState from an effect: React uses
 * `getServerSnapshot` while hydrating, then re-reads this snapshot once on the
 * client. Cached for the life of the page — the probe creates a throwaway
 * context and immediately releases it.
 */
function readCapability(): Capability {
  if (capabilityCache) return capabilityCache;
  if (typeof window === 'undefined') return SERVER_CAPABILITY;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = connection?.saveData === true;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency ?? 8;
  const fine = window.matchMedia('(pointer: fine)').matches;
  capabilityCache = {
    allowed: !reduced && !saveData && !(coarse && cores <= 4) && probeWebGL(),
    quality: fine && !coarse && cores > 4 ? 'high' : 'balanced',
  };
  return capabilityCache;
}

function serverCapability(): Capability {
  return SERVER_CAPABILITY;
}

function subscribeCapability(): () => void {
  return () => {};
}

export function WorldStage<P extends object>({
  scene,
  sceneProps,
  fallback,
  label,
  className,
  children,
}: Readonly<WorldStageProps<P>>) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { allowed, quality } = useSyncExternalStore(subscribeCapability, readCapability, serverCapability);
  const [nearScreen, setNearScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const [Scene, setScene] = useState<WorldSceneComponent<P> | null>(null);
  const [failed, setFailed] = useState(false);

  // Track proximity (to fetch the chunk before the world scrolls in) and
  // on-screen state (to pause drawing the moment it leaves the viewport).
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const near = new IntersectionObserver(
      ([entry]) => setNearScreen(entry.isIntersecting),
      { rootMargin: '320px 0px' },
    );
    const visible = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { rootMargin: '40px 0px' },
    );
    near.observe(host);
    visible.observe(host);
    const syncTab = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', syncTab);
    return () => {
      near.disconnect();
      visible.disconnect();
      document.removeEventListener('visibilitychange', syncTab);
    };
  }, []);

  // Lazy chunk: imported only when allowed and about to be seen.
  useEffect(() => {
    if (!allowed || !nearScreen || Scene || failed) return;
    let cancelled = false;
    scene()
      .then((module) => {
        if (!cancelled) setScene(() => module.default);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [allowed, nearScreen, scene, Scene, failed]);

  // A lost GPU context is not recoverable here; keep the static world.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      setFailed(true);
    };
    host.addEventListener('webglcontextlost', onLost, true);
    return () => host.removeEventListener('webglcontextlost', onLost, true);
  }, []);

  const ready = allowed && Scene !== null && !failed;
  const active = ready && onScreen && tabVisible;

  return (
    <div
      ref={hostRef}
      className={className ? `${styles.stage} ${className}` : styles.stage}
      data-world-stage={label}
      data-world-mode={ready ? 'webgl' : 'static'}
      data-world-active={active ? 'true' : 'false'}
    >
      {ready && Scene ? (
        <div className={styles.stageScene} aria-hidden="true">
          <SceneBoundary onFail={() => setFailed(true)}>
            <Scene {...sceneProps} active={active} quality={quality} />
          </SceneBoundary>
        </div>
      ) : null}
      <div className={styles.stageStatic} aria-hidden="true" data-world-static={ready ? 'hidden' : 'shown'}>
        {fallback}
      </div>
      {children}
    </div>
  );
}
