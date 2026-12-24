'use client';

/**
 * KNOuX Build OS workspace shell.
 *
 * Owns exactly one reducer and fetches exactly one set of facts. Every child
 * reads from the state it is given and dispatches intent back up; no surface
 * keeps its own copy of project state, which is what stops the header and a
 * pane from disagreeing about the same fact.
 *
 * The Composer is preserved and remains the genesis layer. It is rendered
 * inside the `genesis` surface, not replaced.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import {
  buildReducer,
  initialBuildState,
  type BuildAction,
  type BuildWorkspaceState,
} from '@/lib/build/workspace-state';
import { resolveExecutionMode, resolveAgentSelection } from '@/lib/build/execution-mode';
import { useBuildSession } from './BuildSession';
import { useSetStarfieldVisual } from '@/components/identity/StoreStarfieldProvider';
import { stageToSkyPhase } from '@/lib/build/generator-state';
import { deriveTopology } from '@/lib/build/topology/derive';
import { layoutTopology } from '@/lib/build/topology/layout';
import { summariseIntent } from '@/lib/build/intent-summary';
import type { RoutingDecision } from '@/lib/build/types';
import { parsePreferences, PREFERENCES_KEY } from '@/lib/build/preferences';
import './build-os.css';
import panelStyles from './marketplace-panel.module.css';

/**
 * The workspace furniture is loaded on demand.
 *
 * This module is the workspace's state and context, and it is imported by
 * every surface of Build — including the landing, which is a single composed
 * screen and needs none of this furniture. The surfaces themselves pull in the
 * provider centre, the AI surfaces, the composer and the spatial workspace:
 * several hundred kilobytes of code that a visitor who never opens the
 * workspace must not download, parse and evaluate before the landing can
 * present its first frame.
 *
 * They are loaded when the workspace that uses them is rendered.
 */
const WorkspaceModeSwitcher = dynamic(() => import('./WorkspaceModeSwitcher').then((module) => module.WorkspaceModeSwitcher));

// Marketplace panel wrapper component
const MarketplacePanelWrapper = ({ children }: { children: ReactNode }) => (
  <div className={panelStyles['marketplace-panel']}>
    <div className={panelStyles['marketplace-panel-header']}>
      <div className={panelStyles['marketplace-panel-title']}>Marketplace</div>
      <div className={panelStyles['marketplace-panel-actions']}>
        <button className={panelStyles['marketplace-panel-action']} onClick={() => window.open('/build/market', '_blank')}>Browse Marketplace</button>
      </div>
    </div>
    {children}
  </div>
);

// NEW: Marketplace-connected controls panel
const MarketplaceControls = dynamic(() => import('./MarketplaceControls').then((module) => module.MarketplaceControls));

const BuildWorkspaceHeader = dynamic(() => import('./BuildWorkspaceHeader').then((module) => module.BuildWorkspaceHeader));
const WorkspaceCanvas = dynamic(() => import('./WorkspaceCanvas').then((module) => module.WorkspaceCanvas));
const WorkspaceStatusRail = dynamic(() => import('./WorkspaceStatusRail').then((module) => module.WorkspaceStatusRail));
const CommandDeck = dynamic(() => import('./CommandDeck').then((module) => module.CommandDeck));
const SpatialWorkspace = dynamic(() => import('../spatial/SpatialWorkspace').then((module) => module.SpatialWorkspace));

const BuildStateContext = createContext<{
  state: BuildWorkspaceState;
  dispatch: (action: BuildAction) => void;
  refresh: () => Promise<void>;
} | null>(null);

export function useBuildWorkspace() {
  const context = useContext(BuildStateContext);
  if (!context) throw new Error('useBuildWorkspace must be used inside KnouxBuildWorkspace.');
  return context;
}

type ProjectResponse = {
  adapter: {
    id: string;
    label: string;
    environment: BuildWorkspaceState['adapter']['environment'];
    capabilities: BuildWorkspaceState['adapter']['capabilities'];
    blockers: BuildWorkspaceState['adapter']['blockers'];
  };
  snapshot: import('@/lib/build/types').ProjectSnapshot & {
    name: string;
    root: string;
    framework: string | null;
    packageManager: string | null;
    routes: { route: string; file: string }[];
    apiRoutes: { route: string; file: string }[];
    files: { path: string; language: string; bytes: number; lines: number | null; role: string }[];
    tests: { file: string; bytes: number }[];
    scripts: { name: string; command: string }[];
    dependencies: { name: string; version: string; dev: boolean }[];
    graph: NonNullable<BuildWorkspaceState['graph']>;
  };
};

type EnvironmentResponse = {
  host?: { name: string; os: string; kind: string };
  environment: 'local' | 'preview' | 'production';
  signals: { name: string; present: boolean; scope: 'server-only' | 'public'; purpose: string }[];
  providers: BuildWorkspaceState['ai']['providers'];
  verificationRunner: { enabled: boolean; allowedTasks: string[]; reason: string };
};

type GitResponse = { git: NonNullable<BuildWorkspaceState['git']> };

/**
 * One fetch pass, shared by both providers below.
 *
 * These two components used to carry near-identical copies of this logic, which
 * is the same copy-paste shape that produced F-14: the copies drift, and the
 * drift is invisible until one of them lies. There is one function now.
 *
 * A 401 is not treated as a failure. It is the workspace boundary answering,
 * and it is reported as `access: 'refused'` so the interface can say what is
 * true — this deployment is real, and reading it requires an account — instead
 * of rendering an empty panel that looks like a bug.
 */
type FactResult<T> = { ok: true; value: T } | { ok: false; refused: boolean };

async function getJson<T>(url: string): Promise<FactResult<T>> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (response.status === 401 || response.status === 403) return { ok: false, refused: true };
    if (!response.ok) return { ok: false, refused: false };
    return { ok: true, value: (await response.json()) as T };
  } catch {
    return { ok: false, refused: false };
  }
}

const UNREADABLE_GIT: NonNullable<BuildWorkspaceState['git']> = {
  available: false,
  branch: null,
  headSha: null,
  originMainSha: null,
  dirty: false,
  ahead: null,
  behind: null,
  files: [],
  commits: [],
  blocker: 'Git state could not be read on this deployment.',
};

export async function readWorkspaceFacts(
  dispatch: (action: BuildAction) => void,
  isCancelled: () => boolean,
  projectRef: string | null = null,
  allowed = true,
): Promise<void> {
  let refused = false;

  const suffix = projectRef ? `?project=${encodeURIComponent(projectRef)}` : '';

  /* The server already proved the deployment policy: when the guard would
     refuse an anonymous read, there is nothing to fetch. The same refusal
     state is produced without a request, so the page shows the sign-in note
     and the console stays clean. */
  if (!allowed) {
    dispatch({ type: 'facts/unavailable' });
    dispatch({ type: 'access/set', access: 'refused' });
    dispatch({
      type: 'status/error',
      error: 'This deployment is read behind a KNOUX account. Sign in to inspect the project, its Git state and its environment.',
    });
    return;
  }

  const applyEnvironment = (value: EnvironmentResponse) => {
    if (value.host) dispatch({ type: 'engineering/update', patch: { host: value.host } });
    dispatch({ type: 'environment/resolved', signals: value.signals, fetchedAt: new Date().toISOString() });
    dispatch({ type: 'verification-runner/resolved', runner: value.verificationRunner ?? null });
    dispatch({ type: 'providers/resolved', providers: value.providers });
    dispatch({
      type: 'runtime/resolved',
      runtime: {
        // The deployed site is the only runtime that exists, and it is
        // serving. No process here is startable or stoppable.
        status: projectRef ? 'unavailable' : 'running',
        pid: null,
        port: null,
        url: projectRef || typeof window === 'undefined' ? null : window.location.origin,
        command: null,
        startedAt: null,
        blocker: 'This deployment is itself the runtime. It cannot supervise processes.',
      },
    });
  };

  // Each fact is independent and is applied the moment it arrives. The
  // environment and Git reads answer in well under a second while the project
  // snapshot walks the tree; holding them behind `Promise.all` kept the whole
  // workspace in `loading` until the slowest read finished. The snapshot still
  // owns `status`: until it resolves the workspace is honestly still loading.
  let environmentValue: EnvironmentResponse | null = null;
  const environmentRead = getJson<EnvironmentResponse>('/api/build/environment').then((environment) => {
    if (isCancelled()) return;
    if (environment.ok) {
      environmentValue = environment.value;
      applyEnvironment(environment.value);
    } else {
      refused = refused || environment.refused;
      dispatch({ type: 'environment/resolved', signals: [], fetchedAt: '' });
      dispatch({ type: 'verification-runner/resolved', runner: null });
    }
  });
  const gitRead = getJson<GitResponse>(`/api/build/git${suffix}`).then((git) => {
    if (isCancelled()) return;
    if (!git.ok) refused = refused || git.refused;
    dispatch({ type: 'git/resolved', git: git.ok ? git.value.git : UNREADABLE_GIT });
  });

  const project = await getJson<ProjectResponse>(`/api/build/project${suffix}`);
  if (isCancelled()) return;
  if (!project.ok) {
    refused = refused || project.refused;
    dispatch({ type: 'facts/unavailable' });
    // `facts/unavailable` resets runtime and adapter to "not yet known". The
    // environment read may have landed before the failure and been wiped by
    // that reset, so its facts are re-applied to keep the runtime truthful.
    if (environmentValue) applyEnvironment(environmentValue);
    dispatch({
      type: 'status/error',
      error: project.refused
        ? 'This deployment is read behind a KNOuX account. Sign in to inspect the project, its Git state and its environment.'
        : 'The project snapshot could not be read on this deployment. Every surface below is therefore showing an unknown state rather than an assumed one.',
    });
  } else {
    dispatch({ type: 'snapshot/resolved', snapshot: project.value.snapshot });
    dispatch({
      type: 'adapter/resolved',
      adapter: project.value.adapter.id,
      label: project.value.adapter.label,
      environment: project.value.adapter.environment,
      capabilities: project.value.adapter.capabilities,
      blockers: project.value.adapter.blockers,
    });
    dispatch({
      type: 'project/resolved',
      project: {
        id: project.value.snapshot.name,
        name: project.value.snapshot.name,
        root: project.value.snapshot.root,
        type: 'unknown',
        framework: project.value.snapshot.framework,
        packageManager: project.value.snapshot.packageManager,
        currentBranch: null,
        headSha: null,
      },
      graph: project.value.snapshot.graph,
    });
  }

  await Promise.all([environmentRead, gitRead]);
  if (isCancelled()) return;

  dispatch({ type: 'access/set', access: refused ? 'refused' : 'granted' });
  if (project.ok) {
    dispatch({ type: 'status/ready' });
    dispatch({ type: 'activity/record', message: `Project loaded: ${project.value.snapshot.name}` });
  }
}

/** Select a sensible agent once providers are known; never overwrite a choice. */
function useDefaultAgentSelection(state: BuildWorkspaceState, dispatch: (action: BuildAction) => void) {
  useEffect(() => {
    if (state.ai.providers.length === 0) return;
    const availableProviderIds = state.ai.providers.map((provider) => provider.id);
    if (state.ai.providerId && availableProviderIds.includes(state.ai.providerId)) return;
    const chosen = resolveAgentSelection({
      availableProviderIds,
      preferredAgentId: state.ai.defaultAgentId,
    });
    if (chosen) dispatch({ type: 'ai/selection', providerId: chosen, modelId: null });
  }, [state.ai.providers, state.ai.defaultAgentId, state.ai.providerId, dispatch]);
}

export function KnouxBuildWorkspace() {
  const [state, dispatch] = useReducer(buildReducer, initialBuildState);
  const mounted = useRef(false);

  // One fetch pass on mount. Each piece is independent, so one failure does not
  // blank the workspace: a failed provider fetch leaves providers unconfigured.
  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    let cancelled = false;

    dispatch({ type: 'status/loading' });

    void readWorkspaceFacts(dispatch, () => cancelled);

    return () => {
      cancelled = true;
    };
  }, []);

  useRuntimeRouting(state, dispatch);
  useDefaultAgentSelection(state, dispatch);

  /**
   * Compiling an intent reads the KNOuX registries, so the compiler and the
   * catalogue behind it are fetched when a request is actually made -- not
   * when the workspace opens. The opening of Build must not download every
   * product, service and capability the institution publishes before it can
   * show a frame.
   */
  const compile = useCallback(async (raw: string) => {
    const { compileBuildIntent } = await import('@/lib/build/intent');
    dispatch({ type: 'intent/compiled', intent: compileBuildIntent(raw) });
  }, []);

  const refresh = useCallback(() => readWorkspaceFacts(dispatch, () => false), []);
  const context = useMemo(() => ({ state, dispatch, refresh }), [state, refresh]);

  const intentSummary = state.intent ? summariseIntent(state.intent) : null;

  return (
    <BuildStateContext.Provider value={context}>
      <div className="build-os">
        <BuildWorkspaceHeader intentSummary={intentSummary} />
        <div className="bo-body">
          <WorkspaceModeSwitcher />
          <div className="bo-canvas">
            {/* Marketplace panel - positioned in right workbench for PREVIEW mode */}
            {state.workspace.activeSurface === 'preview' && (
              <div className={panelStyles['marketplace-panel-wrapper']}>
                <MarketplacePanelWrapper>
                  <MarketplaceControls />
                </MarketplacePanelWrapper>
              </div>
            )}
            {state.workspace.activeSurface === 'overview' ? (
              <SpatialWorkspace />
            ) : state.workspace.activeSurface === 'genesis' ? (
              <CommandDeck onCompile={compile} />
            ) : (
              <WorkspaceCanvas />
            )}
          </div>
        </div>
        <WorkspaceStatusRail />
      </div>
    </BuildStateContext.Provider>
  );
}

export type { BuildWorkspaceState };
export function BuildStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(buildReducer, initialBuildState);
  const session = useBuildSession();
  const pathname = usePathname();
  const setSky = useSetStarfieldVisual();
  const formation = useMemo(() => {
    const topology = deriveTopology(state.engineering.plan ?? state.engineering.draftPlan ?? {});
    return { nodes: layoutTopology(topology).slice(0, 32), edges: topology.edges };
  }, [state.engineering.plan, state.engineering.draftPlan]);
  useEffect(() => { setSky?.({ phase: stageToSkyPhase(state.engineering.stage), ...formation }); }, [setSky, state.engineering.stage, formation]);
  useEffect(() => () => { setSky?.({ phase: 'ambient', nodes: [], edges: [] }); }, [setSky]);
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    // Proof Lab owns an independent engine snapshot; it does not use the
    // Project/Git/Environment/Integrations facts and must not request them
    // anonymously merely because it shares the Build navigation shell.
    if (pathname === '/build/proof-lab') return;
    const current = ++generation.current;
    dispatch({ type: 'status/loading' });
    const allowed = session.authenticated || session.canRead;
    await Promise.all([
      readWorkspaceFacts(dispatch, () => current !== generation.current, state.projectRef, allowed),
      allowed
        ? getJson<import('@/lib/build/integration-types').IntegrationSnapshot>('/api/build/integrations').then((result) => { if (current === generation.current && result.ok) dispatch({ type: 'integrations/resolved', snapshot: result.value }); })
        : Promise.resolve(),
    ]);
  }, [pathname, state.projectRef, session.authenticated, session.canRead]);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('knoux-build-active-project');
      const project = raw ? JSON.parse(raw) : null;
      if (project && typeof project.name === 'string' && typeof project.path === 'string'
        && project.path.length <= 240 && !project.path.startsWith('/') && !project.path.includes('..')
        && !project.path.includes(':') && !project.path.includes('\\') && !project.path.includes('\0') && project.path) {
        dispatch({ type: 'project/activate', name: project.name.slice(0, 100), path: project.path });
      }
    } catch { /* A blocked or malformed session entry does not prevent opening Build. */ }
  }, []);
  useEffect(() => {
    const project = state.recentProjects.find(({ path }) => path === state.projectRef);
    if (!project) return;
    try { sessionStorage.setItem('knoux-build-active-project', JSON.stringify(project)); } catch { /* Tab persistence is optional. */ }
  }, [state.projectRef, state.recentProjects]);
  useEffect(() => { void refresh(); const counter = generation; return () => { counter.current++; }; }, [refresh]);
  useEffect(() => {
    try { const saved = localStorage.getItem(PREFERENCES_KEY); if (saved) { const preferences = parsePreferences(JSON.parse(saved)); dispatch({ type: 'preferences/set', preferences }); dispatch({ type: 'ai/execution-mode', mode: preferences.executionMode }); dispatch({ type: 'ai/default-agent', agentId: preferences.defaultAgentId }); const viewport = preferences.viewport === 'phone' ? { id: 'phone', label: 'MOBILE', width: 390, height: 844 } : preferences.viewport === 'tablet' ? { id: 'tablet', label: 'TABLET', width: 768, height: 1024 } : { id: 'laptop', label: 'LAPTOP', width: 1440, height: 900 }; dispatch({ type: 'preview/viewport', viewport }); } } catch { /* Browser storage is optional. */ }
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dev-shell--compact', state.preferences.compact);
    document.documentElement.classList.toggle('dev-shell--less-evidence', !state.preferences.showEvidence);
    return () => { document.documentElement.classList.remove('dev-shell--compact', 'dev-shell--less-evidence'); };
  }, [state.preferences.compact, state.preferences.showEvidence]);

  useRuntimeRouting(state, dispatch);
  useDefaultAgentSelection(state, dispatch);

  const value = useMemo(() => ({ state, dispatch, refresh }), [state, refresh]);
  return <BuildStateContext.Provider value={value}>{children}</BuildStateContext.Provider>;
}

/** Fetch the canonical server router; a stale answer cannot overwrite a newer question. */
function useRuntimeRouting(state: BuildWorkspaceState, dispatch: (action: BuildAction) => void) {
  const { task, routingMode, providerId, modelId, executionMode, providers } = state.ai;
  const hasProviders = providers.length > 0;
  /**
   * One request per distinct question.
   *
   * The question is the query the router is asked together with the
   * catalogue the answer depends on: the same query against a different
   * catalogue can have a different answer, so the catalogue is part of the
   * key. The key is what makes this a question rather than a render.
   */
  const asked = useRef<string | null>(null);
  /** Whether this shell is still on screen. An answer that arrives after it is not is dropped. */
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    if (!hasProviders) return;
    // Default/Max is real model selection on the chosen provider. When it
    // resolves, the request is manual with that exact model; when it cannot
    // resolve, the existing router mode is used rather than inventing a model.
    const selected = providers.find((provider) => provider.id === providerId) ?? null;
    const resolved = selected
      ? resolveExecutionMode({ mode: executionMode, providerId: selected.id, models: selected.models })
      : null;
    const params = new URLSearchParams({ task });
    if (resolved?.available) {
      params.set('mode', 'manual');
      params.set('provider', resolved.providerId);
      params.set('model', resolved.modelId);
    } else {
      params.set('mode', routingMode);
      // In automatic mode the router chooses. Carrying a provider here would
      // not change its answer, but it would make the answer an input to the
      // next question.
      if (routingMode === 'manual') {
        if (providerId) params.set('provider', providerId);
        if (modelId) params.set('model', modelId);
      }
    }
    const query = params.toString();
    const catalogue = selected ? `${selected.id}:${selected.models.map((model) => model.id).join(',')}` : '';
    const key = `${query}|${catalogue}`;
    if (asked.current === key) return;
    asked.current = key;
    async function load() {
      try {
        // The request is not cancelled when the shell re-renders: a cancelled
        // request is a failed request, and every Build page was paying for
        // one it did not need. An answer that arrives after a newer question
        // was asked is dropped instead.
        const response = await fetch(`/api/build/providers?${query}`, { cache: 'no-store' });
        if (!response.ok) throw new Error('Runtime routing unavailable.');
        const result: { routing: RoutingDecision } = await response.json();
        if (!mounted.current || asked.current !== key) return;
        dispatch({ type: 'routing/resolved', routing: result.routing });
      } catch {
        if (!mounted.current || asked.current !== key) return;
        dispatch({ type: 'routing/resolved', routing: {
          task, mode: routingMode, providerId: null, modelId: null, reason: [],
          status: 'unavailable', blocker: 'The canonical runtime router could not be read. No catalog fallback was substituted.',
        } });
      }
    }
    void load();
  }, [task, routingMode, providerId, modelId, executionMode, providers, hasProviders, dispatch]);
}
