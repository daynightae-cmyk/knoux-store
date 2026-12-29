'use client';

/**
 * Engineering workspace — owner-approved golden orbital identity.
 *
 * Visual redesign only: every value, handler and state source below is the
 * existing Engineering engine (workspace state, host context probe, canonical
 * model catalogue, prepare→stream→plan pipeline, allowlisted verification
 * runner). Canonical signal amber (var(--knoux-9)) marks active execution,
 * selection and focus; canonical violet remains the KNOUX atmosphere.
 */

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { EngineeringContext } from '@/lib/build/engineering-context';
import type { EngineeringSession } from '@/lib/build/engineering-plan';
import { planPrompt } from '@/lib/build/engineering-plan';
import { resolveExecutionMode } from '@/lib/build/execution-mode';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { OPERATOR_REQUIRED, useBuildSession } from '../workspace/BuildSession';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useCanonicalModels } from '../generator/useCanonicalModels';
import { createGenerationRequestLock, generateEngineeringProposal } from './DevWorkspaceHome';
import { currentWorkspaceVerificationChecks } from './verification-results';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { IntelligenceStrip } from '../generator/IntelligenceStrip';
import { KFluxFrame } from '../surfaces/KFluxFrame';
import { LivingSigil } from './LivingSigil';
import { ProjectLauncher } from './ProjectLauncher';
import styles from './engineering-workspace.module.css';

const PreviewSurface = dynamic(() => import('../surfaces/PreviewSurface').then((module) => module.PreviewSurface));
const CodeSurface = dynamic(() => import('../surfaces/CodeSurface').then((module) => module.CodeSurface));
const TerminalSurface = dynamic(() => import('../surfaces/CoreSurfaces').then((module) => module.TerminalSurface));

const LEFT_TABS = ['preview', 'editor', 'terminal', 'logs', 'output'] as const;
type LeftTab = (typeof LEFT_TABS)[number];
const LEFT_LABELS: Record<LeftTab, string> = { preview: 'Live Preview', editor: 'Editor', terminal: 'Terminal', logs: 'Logs', output: 'Output' };

/**
 * The one main-block tab set. It replaces the two competing rows that used to
 * sit above each other (panel views + engineering areas): every old tab is
 * still reachable here or as a secondary row inside its view, and each view
 * gets the full frame instead of shrinking inside a split panel.
 */
const PRIMARY_TABS = ['preview', 'generate', 'areas', 'context'] as const;
type PrimaryTab = (typeof PRIMARY_TABS)[number];
const PRIMARY_LABELS: Record<PrimaryTab, string> = { preview: 'Preview', generate: 'Generation', areas: 'Areas', context: 'Context' };

type ConsoleTab = 'activity' | 'result' | 'diff' | 'output';
const CONSOLE_TABS: readonly ConsoleTab[] = ['activity', 'result', 'diff', 'output'];

const PAGE_ROWS = 8;
function Pager({ page, pages, onChange, label }: Readonly<{ page: number; pages: number; onChange: (next: number) => void; label: string }>) {
  return <div className={styles.pager} role="group" aria-label={label}>
    <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 0} aria-label="Previous page">‹</button>
    <span aria-live="polite">{page + 1} / {pages}</span>
    <button type="button" onClick={() => onChange(page + 1)} disabled={page >= pages - 1} aria-label="Next page">›</button>
  </div>;
}

const IN_FLIGHT_STAGES = new Set(['RESOLVING', 'ROUTING', 'GENERATING']);

type Runner = { enabled: boolean; allowedTasks: string[]; message: string | null; loading: boolean };
type StageState = 'done' | 'active' | 'pending' | 'error';

function StageIcon({ kind }: { kind: string }) {
  const paths: Record<string, string> = {
    plan: 'M4 5h16M4 10h10M4 15h7M17 13l3 3-3 3',
    code: 'M8 6l-5 6 5 6M16 6l5 6-5 6M13 4l-2 16',
    test: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3',
    build: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
    deploy: 'M5 15c-1 3-1 5-1 5s2 0 5-1M14 4c3-1 6-1 6-1s0 3-1 6l-8 8-5-5 8-8zM9 15l-3-3',
    check: 'M4 12l5 5L20 6',
    typecheck: 'M4 6h16M4 12h10M4 18h7M17 15l3 3-3 3',
    lint: 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4zM9 12l2 2 4-4',
    runtime: 'M4 5h16v11H4zM9 20h6M12 16v4M8 9l3 3-3 3M13 12h4',
    refresh: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
    link: 'M9 15l6-6M10.5 6.5l2-2a4 4 0 0 1 5.66 5.66l-2 2M13.5 17.5l-2 2a4 4 0 0 1-5.66-5.66l2-2',
  };
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[kind] ?? paths.check} />
    </svg>
  );
}

/**
 * The one-second runtime clock owns its own state so a running generation does
 * not re-render the whole engineering workspace — preview, code and terminal
 * surfaces included — once per second while tokens stream in.
 */
function RuntimeClock({ startedAt }: { startedAt: number | null }) {
  // The seed comes from the lazy initialiser, not a setState inside the effect:
  // a synchronous `setNow(Date.now())` here is exactly what
  // `react-hooks/set-state-in-effect` rejects, and it is redundant. `elapsed`
  // clamps with `Math.max(0, …)`, so a stale seed between the startedAt change
  // and the first tick reads 00:00:00 — correct for a request that has only
  // just started — and the interval takes over from there.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);
  if (startedAt === null) return <span className={styles.runtimeClock}>NO ACTIVE REQUEST</span>;
  const elapsed = Math.max(0, Math.floor((now - startedAt) / 1000));
  const clock = `${String(Math.floor(elapsed / 3600)).padStart(2, '0')}:${String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
  return <span className={styles.runtimeClock}>RUNTIME {clock}</span>;
}

export function EngineeringWorkspace({
  area,
  context,
  busy,
  error,
  onRefresh,
  tabs,
  children,
}: {
  area: string;
  context: EngineeringContext | null;
  busy: boolean;
  error: string | null;
  onRefresh: () => void;
  tabs: React.ReactNode;
  children: React.ReactNode;
}) {
  const { state, dispatch } = useBuildWorkspace();
  const session = useBuildSession();
  const language = useSiteLanguage();
  const copy = (en: string, ar: string) => resolveRouteCopy(language, en, ar);
  const intelligence = useCanonicalModels();
  const requests = useRef(createGenerationRequestLock());
  const [prompt, setPrompt] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [runnerState, setRunner] = useState<Runner>({ enabled: false, allowedTasks: [], message: null, loading: true });
  const [running, setRunning] = useState<string | null>(null);
  const [runnerNote, setRunnerNote] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<LeftTab>('preview');
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>('preview');
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('activity');
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [logPage, setLogPage] = useState(0);
  const [streamPage, setStreamPage] = useState(0);
  const [filePage, setFilePage] = useState(0);
  const previewBody = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLFormElement>(null);

  const stage = state.engineering.stage;
  const planning = IN_FLIGHT_STAGES.has(stage);
  const plan = state.engineering.plan;
  const host = context?.host ?? null;

  /* The guard answers 403 outside KNOUX_BUILD_OPERATOR_IDS and a disabled
     deployment cannot run anything. Both facts are known from the session
     and environment facts before any request is made, so the blocked runner
     is derived here instead of written from an effect. */
  const blockedRunnerMessage = state.access !== 'granted'
    ? null
    : !session.operator
      ? copy(OPERATOR_REQUIRED.en, OPERATOR_REQUIRED.ar)
      : state.verificationRunner?.enabled === false
        ? state.verificationRunner.reason
        : null;

  useEffect(() => {
    if (state.access !== 'granted' || blockedRunnerMessage !== null) return;
    const controller = new AbortController();
    async function read() {
      try {
        const response = await fetch('/api/build/verify', { cache: 'no-store', signal: controller.signal });
        const value = await response.json() as { enabled?: boolean; allowedTasks?: string[]; message?: string };
        if (controller.signal.aborted) return;
        setRunner({ enabled: Boolean(value.enabled), allowedTasks: value.allowedTasks ?? [], message: value.message ?? null, loading: false });
      } catch {
        if (!controller.signal.aborted) setRunner({ enabled: false, allowedTasks: [], message: 'The verification runner could not be read.', loading: false });
      }
    }
    void read();
    return () => controller.abort();
  }, [state.access, blockedRunnerMessage]);

  const runner: Runner = blockedRunnerMessage === null
    ? runnerState
    : { enabled: false, allowedTasks: [], message: blockedRunnerMessage, loading: false };

  const activeRunner: Runner = state.access === 'granted'
    ? runner
    : { enabled: false, allowedTasks: [], message: 'Verification requires a signed-in operator on this deployment.', loading: state.access === 'unknown' };

  const scope = `${state.projectRef ?? ''}|${state.git?.headSha ?? ''}`;
  const scopeRef = useRef(scope);
  useEffect(() => { scopeRef.current = scope; }, [scope]);

  const provider = state.ai.providers.find((candidate) => candidate.id === state.ai.providerId) ?? null;
  const resolved = provider ? resolveExecutionMode({ mode: state.ai.executionMode, providerId: provider.id, models: provider.models }) : null;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const requirement = prompt.trim();
    if (!requirement || planning) return;
    const request = requests.current.start(scopeRef.current);
    if (!request) return;
    const isCurrent = () => requests.current.isCurrent(request, scopeRef.current);
    const update = (patch: Partial<EngineeringSession>) => { if (isCurrent()) dispatch({ type: 'engineering/update', requestId: request.id, patch }); };
    const record = (message: string) => { if (isCurrent()) dispatch({ type: 'activity/record', message }); };
    const checkout = { project: state.project?.name ?? null, worktree: state.project?.root ?? null, branch: state.git?.branch ?? null, projectRef: state.projectRef, projectId: state.project?.id ?? null, headSha: state.git?.headSha ?? null };
    dispatch({ type: 'engineering/begin', requestId: request.id, context: checkout, requested: { mode: state.ai.routingMode, profile: state.ai.generationProfile, providerId: state.ai.routingMode === 'manual' ? state.ai.providerId : null, modelId: state.ai.routingMode === 'manual' ? state.ai.modelId : null, buildMode: state.ai.buildMode } });
    setStartedAt(Date.now());
    record(`Engineering request submitted: ${requirement.slice(0, 120)}`);
    try {
      const { compileBuildIntent } = await import('@/lib/build/intent');
      const intent = compileBuildIntent(requirement);
      dispatch({ type: 'intent/compiled', intent });
      const messages = [{ role: 'user', content: planPrompt(intent, checkout) }];
      await generateEngineeringProposal({
        request,
        requirement,
        mode: state.ai.routingMode,
        profile: state.ai.generationProfile,
        manualSelection: { providerId: state.ai.providerId, modelId: state.ai.modelId },
        models: intelligence.models,
        messages,
        isCurrent,
        update,
        record,
      });
    } finally {
      setStartedAt(null);
      requests.current.finish(request);
    }
  }

  const cancel = useCallback(() => { requests.current.cancel(); setStartedAt(null); }, []);

  async function runTask(task: 'lint' | 'typecheck' | 'test' | 'build') {
    if (!activeRunner.enabled || running) return;
    if (!session.operator) { setRunnerNote(copy(OPERATOR_REQUIRED.en, OPERATOR_REQUIRED.ar)); return; }
    setRunning(task);
    setRunnerNote(null);
    try {
      const response = await fetch('/api/build/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ task }) });
      const value = await response.json() as { snapshot?: { checks: unknown[]; headSha: string | null; capturedAt: string; sourceState?: 'clean' | 'wip' | 'unknown' }; diagnostics?: unknown[]; message?: string };
      if (!response.ok || !value.snapshot) { setRunnerNote(value.message ?? 'The verification runner refused this task.'); return; }
      dispatch({ type: 'verification/resolved', snapshot: value.snapshot as never });
      if (value.diagnostics) dispatch({ type: 'diagnostics/resolved', diagnostics: value.diagnostics as never });
      dispatch({ type: 'activity/record', message: `Verification ${task} completed on the allowlisted runner.` });
    } catch {
      setRunnerNote('The verification request could not be completed.');
    } finally {
      setRunning(null);
    }
  }

  const checks = currentWorkspaceVerificationChecks(state);
  const buildCheck = checks.find((entry) => entry.id === 'build');
  const check = (id: string) => checks.find((entry) => entry.id === id);
  const checkState = (id: string, task: string): StageState => {
    const receipt = check(id);
    if (running === task) return 'active';
    if (receipt?.status === 'pass') return 'done';
    if (receipt?.status === 'fail') return 'error';
    return 'pending';
  };
  const tools = context?.tools ?? [];
  const availableTools = tools.filter((tool) => tool.state === 'available');
  const gitFiles = state.git?.files ?? [];
  const stream = state.activity.slice(0, 40);
  const reactVersion = state.snapshot?.dependencies.find((dependency) => dependency.name === 'react')?.version ?? null;
  const synced = state.git?.available && state.git.ahead === 0 && state.git.behind === 0;

  /* Every long list is a fixed window with explicit page controls. Nothing is
     hidden and no region needs a scrollbar: the page count is derived from the
     real list length, and the controls are the only way the window moves. */
  const logPages = Math.max(1, Math.ceil(stream.length / PAGE_ROWS));
  const logPageSafe = Math.min(logPage, logPages - 1);
  const logSlice = stream.slice(logPageSafe * PAGE_ROWS, (logPageSafe + 1) * PAGE_ROWS);
  const streamText = state.engineering.streamText;
  const streamPages = Math.max(1, Math.ceil(streamText.length / 1400));
  const streamPageSafe = Math.min(streamPage, streamPages - 1);
  const streamSlice = streamText.slice(streamPageSafe * 1400, (streamPageSafe + 1) * 1400);
  const filePages = Math.max(1, Math.ceil(gitFiles.length / PAGE_ROWS));
  const filePageSafe = Math.min(filePage, filePages - 1);
  const fileSlice = gitFiles.slice(filePageSafe * PAGE_ROWS, (filePageSafe + 1) * PAGE_ROWS);

  const pipeline: { id: string; label: string; description: string; state: StageState }[] = [
    { id: 'plan', label: 'PLAN', description: 'Analyze & Plan', state: plan ? 'done' : stage === 'RESOLVING' || stage === 'ROUTING' ? 'active' : 'pending' },
    { id: 'code', label: 'CODE', description: 'Implement Features', state: plan ? 'done' : stage === 'GENERATING' ? 'active' : 'pending' },
    { id: 'test', label: 'TEST', description: 'Run Tests', state: checkState('test', 'test') },
    { id: 'build', label: 'BUILD', description: 'Create Package', state: checkState('build', 'build') },
    { id: 'deploy', label: 'DEPLOY', description: 'Release to Users', state: state.adapter.capabilities['deploy.trigger'] === 'available' ? 'active' : 'pending' },
  ];

  const timeline: { id: string; label: string; task: string }[] = [
    { id: 'typecheck', label: 'Typecheck', task: 'typecheck' },
    { id: 'lint', label: 'Lint', task: 'lint' },
    { id: 'test', label: 'Tests', task: 'test' },
    { id: 'build', label: 'Build', task: 'build' },
  ];

  const previewUrl = state.runtime.url && !state.projectRef ? `${state.runtime.url}${state.workspace.selectedRoute ?? '/'}` : null;
  /* The preview is ready only when the real iframe document reported it for
     this exact URL. A runtime URL alone is not readiness. */
  const previewReady = state.preview.readiness === 'ready' && state.preview.readyUrl === previewUrl;

  /* Reference side column: every action is a real bridge to the measured
     preview. Reload dispatches the reducer event, the inspector arms
     PreviewSurface's same-origin DOM reader through one window event, and the
     copy action writes the measured runtime URL — nothing here invents a
     result; each outcome is reported back as a status note. */
  const [sideNote, setSideNote] = useState<string | null>(null);
  const copyPreviewLink = useCallback(async () => {
    if (!previewUrl) return;
    try {
      await navigator.clipboard.writeText(previewUrl);
      setSideNote('Preview link copied to the clipboard.');
    } catch {
      setSideNote('Clipboard access was refused by the browser.');
    }
  }, [previewUrl]);
  const armInspector = useCallback(() => {
    if (!previewReady) {
      setSideNote('Inspection needs a loaded same-origin document.');
      return;
    }
    window.dispatchEvent(new CustomEvent('knoux:preview-inspect'));
    setSideNote('DOM inspector armed — click an element in the canvas.');
  }, [previewReady]);

  const activitySteps = [
    { label: 'Preparing', state: planning ? 'done' : 'pending' },
    { label: 'Planning', state: stage === 'RESOLVING' || stage === 'ROUTING' ? 'active' : plan ? 'done' : 'pending' },
    { label: 'Generating', state: stage === 'GENERATING' ? 'active' : plan ? 'done' : 'pending' },
    { label: 'Streaming', state: state.engineering.streamText ? 'active' : plan ? 'done' : 'pending' },
    { label: 'Completed', state: plan ? 'done' : 'pending' },
  ] as const;

  return (
    <div className={styles.workspace} data-area={area} dir="ltr">
      {/* The page's one h1. The shared R3 header title is a label, so the
          Engineering destination names itself inside its own content region. */}
      <h1 className={styles.visuallyHidden}>{copy('Engineering', 'الهندسة')}</h1>
      <header className={styles.masthead}>
        <span className={styles.statusPill} data-state={planning ? 'active' : plan ? 'done' : 'idle'}>
          <i aria-hidden="true" />
          {planning ? stage : plan ? 'PLANNED' : stage === 'LISTENING' ? 'AWAITING REQUEST' : stage}
        </span>
        <div className={styles.projectCard}>
          <StageIcon kind="build" />
          <div><strong>{state.project?.name ?? 'PROJECT UNREAD'}</strong><small>{state.project?.root ?? 'No project connected'}</small></div>
        </div>
        <div className={styles.projectCard}>
          <StageIcon kind="code" />
          <div><strong>{state.git?.branch ?? 'NO BRANCH'}</strong><small>@ {state.git?.headSha ? state.git.headSha.slice(0, 7) : 'UNKNOWN'}</small></div>
        </div>
        <div className={styles.projectCard} data-sync={synced ? 'synced' : 'unknown'}>
          <StageIcon kind="check" />
          <div><strong>{state.git?.available ? (synced ? 'SYNCED' : `AHEAD ${state.git.ahead ?? '?'} / BEHIND ${state.git.behind ?? '?'}`) : 'GIT UNREAD'}</strong><small>{state.environment.fetchedAt ? `Measured ${state.environment.fetchedAt.slice(11, 19)}` : 'Not measured'}</small></div>
        </div>
        <button type="button" className={styles.projectLauncher} onClick={() => setLauncherOpen(true)}>Open / Import project</button>
        <RuntimeClock startedAt={startedAt} />
      </header>

      <ol className={styles.pipeline} aria-label="Engineering pipeline" tabIndex={0}>
        {pipeline.map((step, index) => (
          <li key={step.id} data-state={step.state}>
            <span className={styles.pipelineNode}><StageIcon kind={step.state === 'done' ? 'check' : step.id} /></span>
            <span className={styles.pipelineText}><strong>{step.label}</strong><small>{step.description}</small></span>
            {index < pipeline.length - 1 ? <span className={styles.pipelineLink} aria-hidden="true" /> : null}
          </li>
        ))}
      </ol>

      <section className={styles.mainBlock} aria-label="Engineering workspace">
        {/* One tab strip: the workspace tabs, and — while the preview is the
            active view — the preview's own views plus its address/reload
            controls ride the same 36px row. Three stacked header rows used to
            stand between the pipeline and the canvas. */}
        <div className={styles.tabBar}>
          <div className={styles.primaryTabs} role="tablist" aria-label="Engineering workspace views">
            {PRIMARY_TABS.map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={primaryTab === tab} onClick={() => setPrimaryTab(tab)}>
                {tab === 'preview' ? <StageIcon kind="runtime" /> : null}{PRIMARY_LABELS[tab]}
              </button>
            ))}
          </div>
          {primaryTab === 'preview' ? (
            <div className={styles.panelTabs} role="tablist" aria-label="Preview workspace views">
              {LEFT_TABS.map((tab) => (
                <button key={tab} type="button" role="tab" aria-selected={leftTab === tab} onClick={() => setLeftTab(tab)}>
                  {tab === 'preview' ? <StageIcon kind="runtime" /> : null}{LEFT_LABELS[tab]}
                </button>
              ))}
            </div>
          ) : null}
          {primaryTab === 'preview' && leftTab === 'preview' ? (
            <div className={styles.browserBar}>
              <span className={styles.browserControls}>
                <button type="button" aria-label="Reload preview" onClick={() => dispatch({ type: 'preview/refresh' })}>⟳</button>
                <button type="button" aria-label="Fullscreen preview" onClick={() => { void previewBody.current?.requestFullscreen?.(); }}>⛶</button>
              </span>
              <span className={styles.address} title={previewUrl ?? undefined}>
                {previewUrl ? <><i data-secure={previewUrl.startsWith('https://')} aria-hidden="true" /><span className={styles.addressText}>{previewUrl}</span>{previewReady ? <em data-ready="true">Ready</em> : <em data-pending="true">Awaiting document…</em>}</> : <span className={styles.addressText}>no runtime measured · preview unavailable</span>}
              </span>
            </div>
          ) : null}
        </div>
        <div className={styles.viewBody}>
        <section className={styles.preview} data-active={primaryTab === 'preview'} aria-label="Live preview">
          {leftTab === 'preview' ? (
            <div className={styles.previewSplit}>
            <header className={styles.canvasHead}>
              <StageIcon kind="runtime" />
              <strong>Live Preview</strong>
              <small>Real-time preview of your application</small>
            </header>
            <div className={styles.previewBody} ref={previewBody} data-preview-ready={previewReady ? '' : undefined}>
              <KFluxFrame state={planning ? 'generating' : previewReady ? 'connected' : previewUrl ? 'validating' : 'idle'}>
                {previewUrl ? (
                  <PreviewSurface compactFit workspace />
                ) : (
                  <div className={styles.noRuntime}>
                    <LivingSigil context="preview" state={planning ? 'processing' : state.preview.readiness === 'error' ? 'error' : 'waiting'} label="Preview runtime waiting for a real document" />
                    <strong>No preview runtime measured</strong>
                    <p>{state.runtime.blocker ?? 'This deployment reports no runtime URL for the preview field.'}</p>
                    <div className={styles.noRuntimeActions}>
                      <button type="button" onClick={() => dispatch({ type: 'preview/refresh' })}>Re-measure</button>
                      <button type="button" onClick={() => setLauncherOpen(true)}>Open / Import project</button>
                    </div>
                  </div>
                )}
              </KFluxFrame>
            </div>
            <aside className={styles.previewSide} aria-label="Preview overview and quick actions">
              <section className={styles.overviewCard}>
                <header>
                  <StageIcon kind="runtime" />
                  <h2>Preview Overview</h2>
                  <span className={styles.liveBadge} data-state={previewReady ? 'live' : previewUrl ? 'pending' : 'idle'}>{previewReady ? 'Live' : previewUrl ? 'Loading' : 'Offline'}</span>
                </header>
                <div className={styles.overviewBody}>
                  <span className={styles.overviewGlyph} aria-hidden="true">
                    <svg viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`} focusable="false">
                      {MARK_PATHS.map((path) => <path key={path.id} d={path.d} fill="none" stroke="var(--gold-soft)" strokeWidth="10" strokeLinejoin="round" />)}
                    </svg>
                  </span>
                  <div>
                    <strong>{previewReady ? 'Application Ready' : previewUrl ? 'Awaiting document' : 'No preview runtime'}</strong>
                    <small>{previewReady ? 'The same-origin document is loaded and serving.' : previewUrl ? 'The preview reports live only after the real document loads.' : 'Open or import a project that reports a runtime URL.'}</small>
                  </div>
                </div>
                <button type="button" className={styles.openTab} disabled={!previewUrl} title={previewUrl ? 'Open the preview in a new browser tab' : 'No runtime URL measured yet'} onClick={() => { if (previewUrl) window.open(previewUrl, '_blank', 'noopener'); }}>Open in New Tab ↗</button>
              </section>
              <section className={styles.actionsCard}>
                <header>
                  <StageIcon kind="check" />
                  <h2>Quick Actions</h2>
                </header>
                <button type="button" onClick={() => dispatch({ type: 'preview/refresh' })}><span className={styles.actionIcon} aria-hidden="true"><StageIcon kind="refresh" /></span><span className={styles.actionText}><strong>Reload Preview</strong><small>Refresh the preview</small></span></button>
                <button type="button" disabled={!previewReady} title={previewReady ? 'Arm the DOM inspector over the loaded document' : 'Inspection needs a loaded same-origin document'} onClick={armInspector}><span className={styles.actionIcon} aria-hidden="true"><StageIcon kind="code" /></span><span className={styles.actionText}><strong>Inspect DOM</strong><small>Inspect and debug</small></span></button>
                <button type="button" disabled={!previewUrl} title={previewUrl ? 'Copy the measured preview URL' : 'No runtime URL measured yet'} onClick={() => void copyPreviewLink()}><span className={styles.actionIcon} aria-hidden="true"><StageIcon kind="link" /></span><span className={styles.actionText}><strong>Copy Preview Link</strong><small>Share the preview URL</small></span></button>
                {sideNote ? <p className={styles.sideNote} role="status">{sideNote}</p> : null}
              </section>
            </aside>
            </div>
          ) : (
            <div className={styles.previewBody}>
              {leftTab === 'editor' ? <CodeSurface /> : null}
              {leftTab === 'terminal' ? <TerminalSurface /> : null}
              {leftTab === 'logs' ? (
                <div className={styles.windowStack}>
                  <ol className={styles.logList}>
                    {logSlice.map((event) => <li key={event.id}><time dateTime={event.at}>{event.at.slice(11, 19)}</time><span>{event.message}</span></li>)}
                    {!stream.length ? <li><span>No operation has been recorded in this browser session.</span></li> : null}
                  </ol>
                  {stream.length > PAGE_ROWS ? <Pager page={logPageSafe} pages={logPages} onChange={setLogPage} label="Activity log pages" /> : null}
                </div>
              ) : null}
              {leftTab === 'output' ? (
                <div className={styles.outputPane}>
                  {plan ? <ul>{Object.entries(plan).filter(([, value]) => Array.isArray(value)).slice(0, 8).map(([section, value]) => <li key={section}><strong>{section}</strong><span>{(value as string[]).slice(0, 2).join(' · ')}</span></li>)}</ul> : <p>No proposal output yet. Submit a requirement to generate a real plan.</p>}
                  {state.diagnostics.length ? <ul>{state.diagnostics.slice(0, 8).map((item) => <li key={item.id}><span>{item.message}</span></li>)}</ul> : null}
                </div>
              ) : null}
            </div>
          )}
        </section>

        <section className={styles.console} data-active={primaryTab === 'generate'} aria-label="AI engineering console">
          <div className={styles.consoleControls}>
            <IntelligenceStrip
              models={intelligence.models}
              providers={intelligence.providers}
              loading={intelligence.loading}
              error={intelligence.error}
              onModelSelect={(model) => {
                dispatch({ type: 'ai/routing-mode', mode: 'manual' });
                dispatch({ type: 'ai/selection', providerId: model.providerId, modelId: model.modelId });
              }}
              onSetAuto={() => dispatch({ type: 'ai/routing-mode', mode: 'auto' })}
            />
            <p className={styles.resolveNote} role="status">{resolved ? resolved.reason : 'AUTO delegates to the canonical RouterV2. Agent selection remains separate from the inference model.'}</p>
          </div>

          <div className={styles.resultTabs} role="tablist" aria-label="Generation views">
            {CONSOLE_TABS.map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={consoleTab === tab} onClick={() => setConsoleTab(tab)}>{tab === 'activity' ? 'Activity' : tab === 'result' ? 'Result' : tab === 'diff' ? 'Diff' : 'Output'}</button>
            ))}
            <span className={styles.resultState} data-state={plan ? 'done' : 'pending'}>{plan ? '✓ Ready' : 'Waiting'}</span>
          </div>

          {consoleTab === 'activity' ? (
            <div className={styles.activity} role="log" aria-label="Execution activity" data-live={planning}>
              <header><i aria-hidden="true" /><strong>{planning ? 'Agent is working…' : 'Execution idle'}</strong><small>{state.engineering.characters} characters streamed</small></header>
              <ol>
                {activitySteps.map((step) => (
                  <li key={step.label} data-state={step.state}><span>{step.label}</span>{step.state === 'done' ? <em>✓</em> : step.state === 'active' ? <em data-spin>⟳</em> : <em>○</em>}</li>
                ))}
              </ol>
              {state.engineering.error ? <p role="alert">{state.engineering.error}</p> : null}
            </div>
          ) : null}

          {consoleTab === 'result' ? <div className={styles.resultBody}><CodeSurface /></div> : null}
          {consoleTab === 'diff' ? (
            <div className={styles.resultBody}>
              <ul className={styles.logList}>
                {fileSlice.map((file) => <li key={file.path}><time>{file.state}</time><span>{file.path}</span></li>)}
                {!gitFiles.length ? <li><span>{state.git?.available ? 'Working tree clean · 0 changes' : 'Git state unread on this deployment.'}</span></li> : null}
              </ul>
              {gitFiles.length > PAGE_ROWS ? <Pager page={filePageSafe} pages={filePages} onChange={setFilePage} label="Changed files pages" /> : null}
            </div>
          ) : null}
          {consoleTab === 'output' ? (
            <div className={styles.resultBody}>
              <div className={styles.outputPane}>
                {plan ? <ul>{Object.entries(plan).filter(([, value]) => Array.isArray(value)).slice(0, 8).map(([section, value]) => <li key={section}><strong>{section}</strong><span>{(value as string[]).slice(0, 2).join(' · ')}</span></li>)}</ul> : <p>No proposal output yet. Submit a requirement to generate a real plan.</p>}
                {state.diagnostics.length ? <ul>{state.diagnostics.slice(0, 8).map((item) => <li key={item.id}><span>{item.message}</span></li>)}</ul> : null}
              </div>
            </div>
          ) : null}

          {streamText ? (
            <div className={styles.windowStack}>
              <pre className={styles.conversationOutput}>{streamSlice}</pre>
              {streamPages > 1 ? <Pager page={streamPageSafe} pages={streamPages} onChange={setStreamPage} label="Stream output pages" /> : null}
            </div>
          ) : null}

          <div className={styles.actions}>
            <button type="button" className={styles.run} disabled={!prompt.trim() || planning} onClick={() => composerRef.current?.requestSubmit()}>Run</button>
            <button type="button" disabled={!planning} onClick={cancel}>Stop Generation</button>
            <button type="button" disabled={!plan} onClick={() => { setPrimaryTab('generate'); setConsoleTab('output'); }}>Review</button>
            <button type="button" disabled={!activeRunner.enabled || running !== null} onClick={() => void runTask('test')}>{running === 'test' ? 'Testing…' : 'Test'}</button>
            <button type="button" disabled={!activeRunner.enabled || running !== null} onClick={() => void runTask('build')}>{running === 'build' ? 'Building…' : 'Build'}</button>
            <span className={styles.runnerNote}>
              {activeRunner.loading ? 'Reading the verification runner…' : activeRunner.enabled ? `Allowlisted runner: ${activeRunner.allowedTasks.join(', ')}` : activeRunner.message ?? 'Verification execution is disabled on this deployment.'}
            </span>
          </div>
          {runnerNote ? <p className={styles.runnerAlert} role="status">{runnerNote}</p> : null}
          {error ? <p className={styles.runnerAlert} role="alert">{error}</p> : null}
        </section>

        <section className={styles.areas} data-active={primaryTab === 'areas'} aria-label="Engineering areas">
          {tabs}
          <div className={styles.areaBody}>{children}</div>
        </section>

        <aside className={styles.intelligence} aria-label="Project intelligence" data-active={primaryTab === 'context'}>
          <section>
            <h2><StageIcon kind="build" />Project Information</h2>
            <dl>
              <div><dt>Name</dt><dd>{state.project?.name ?? 'UNREAD'}</dd></div>
              <div><dt>Version</dt><dd>{state.snapshot ? 'UNMEASURED' : 'UNREAD'}</dd></div>
              <div><dt>Branch</dt><dd>{state.git?.branch ?? 'UNKNOWN'}</dd></div>
              <div><dt>Commit</dt><dd>{state.git?.headSha ? `${state.git.headSha.slice(0, 4)}…${state.git.headSha.slice(-3)}` : 'UNKNOWN'}</dd></div>
              <div><dt>Last Sync</dt><dd>{state.environment.fetchedAt ? state.environment.fetchedAt.slice(11, 19) : 'NOT MEASURED'}</dd></div>
            </dl>
          </section>
          <section data-state={state.git?.available ? (state.git.dirty ? 'changed' : 'clean') : 'unknown'}>
            <h2><StageIcon kind="check" />Git Status</h2>
            <p>{state.git?.available ? (state.git.dirty ? `Working tree changed · ${gitFiles.length} files` : 'Working Tree Clean') : 'Git unread'}</p>
            <small>{state.git?.available ? `${gitFiles.length} changes · ${state.git.branch ?? 'no branch'}` : 'Sign in to read Git state.'}</small>
          </section>
          <section>
            <h2><StageIcon kind="runtime" />Environment</h2>
            <p>{host ? `${host.os} ${host.architecture}` : 'HOST UNMEASURED'}</p>
            <small>{host ? `Node.js ${host.node}` : 'Node unknown'}{reactVersion ? ` · React ${reactVersion}` : ''}</small>
          </section>
          <section>
            <h2><StageIcon kind="test" />Available Tools</h2>
            <p>{availableTools.length ? availableTools.slice(0, 6).map((tool) => tool.label).join(' · ') : 'NONE DETECTED'}</p>
            <small>{context ? `${availableTools.length} / ${tools.length} in PATH` : 'Host not measured'}</small>
          </section>
          <section data-state={checks.length ? 'verified' : activeRunner.enabled ? 'pending' : 'blocked'}>
            <h2><StageIcon kind="lint" />Verification</h2>
            <p>Status · {checks.length ? `${checks.filter((entry) => entry.status === 'pass').length}/${checks.length} passed` : activeRunner.enabled ? 'Pending…' : 'Blocked'}</p>
            <small>{activeRunner.enabled ? 'Allowlisted runner available' : activeRunner.message ?? 'Runner disabled on this deployment'}</small>
          </section>
        </aside>
        </div>
      </section>

      {/* Reference fact strip: the five facts the operator checks first, read
          from the real state — adapter environment, measured project, branch,
          the build receipt at this exact HEAD, and the runtime status. */}
      {/* A <dl> allows only dt/dd groups, script, template or a single <div>
          per group; the icon wrapper around dt/dd is a nested <div>, which is
          what axe reported as definition-list/dlitem on every engine load. A
          labelled list of the same five facts keeps the visual grid and gives
          each fact a valid structure. */}
      <ul className={styles.factStrip} aria-label="Workspace facts">
        <li><StageIcon kind="runtime" /><span className={styles.factPair}><span className={styles.factLabel}>Environment</span><span className={styles.factValue}>{state.adapter.environment}</span></span></li>
        <li><StageIcon kind="build" /><span className={styles.factPair}><span className={styles.factLabel}>Project</span><span className={styles.factValue}>{state.project?.name ?? 'UNREAD'}</span></span></li>
        <li><StageIcon kind="code" /><span className={styles.factPair}><span className={styles.factLabel}>Branch</span><span className={styles.factValue}>{state.git?.branch ?? 'NO BRANCH'}</span></span></li>
        <li><StageIcon kind="test" /><span className={styles.factPair}><span className={styles.factLabel}>Last Build</span><span className={styles.factValue}>{buildCheck ? `${buildCheck.status.toUpperCase()}${state.verification?.capturedAt ? ` · ${state.verification.capturedAt.slice(11, 19)}` : ''}` : 'NOT RUN AT THIS HEAD'}</span></span></li>
        <li><StageIcon kind="check" /><span className={styles.factPair}><span className={styles.factLabel}>Status</span><span className={styles.factValue} data-state={state.runtime.status === 'running' ? 'ok' : undefined}>{state.runtime.url ? state.runtime.status.toUpperCase() : 'NO RUNTIME REPORTED'}</span></span></li>
      </ul>

      <form ref={composerRef} className={styles.composer} onSubmit={(event) => void submit(event)}>
        <label className={styles.visuallyHidden} htmlFor="engineering-requirement">Describe what KNOUX should build or refine</label>
        <textarea
          id="engineering-requirement"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Describe what to build, or continue with a refinement…"
          rows={2}
        />
        <div className={styles.quickActions}>
          <span className={styles.composerSummary}>{state.ai.routingMode === 'manual' ? `${state.ai.providerId ?? 'MANUAL'} / ${state.ai.modelId ?? 'UNSELECTED'}` : 'AUTO · RouterV2'} · {state.ai.generationProfile}</span>
          <button type="button" disabled={!activeRunner.enabled || running !== null} onClick={() => void runTask('test')} title={activeRunner.enabled ? 'Run the allowlisted test task' : activeRunner.message ?? 'Verification runner unavailable'}><StageIcon kind="test" />Run Tests</button>
          {planning ? <button type="button" className={styles.run} onClick={cancel}>Stop Generation</button> : <button type="submit" className={styles.run} disabled={!prompt.trim()}><StageIcon kind="plan" />{plan ? 'Continue / Refine' : 'Generate Plan'}</button>}
        </div>
      </form>

      <section className={styles.timeline} aria-label="Verification timeline" tabIndex={0}>
        <header><StageIcon kind="lint" /><div><strong>Verification Timeline</strong><small>Track your build pipeline</small></div></header>
        <ol>
          {timeline.map((entry, index) => {
            const receipt = check(entry.id);
            const stepState = checkState(entry.id, entry.task);
            return (
              <li key={entry.id} data-state={stepState}>
                <span className={styles.timelineNode}>{stepState === 'done' ? <StageIcon kind="check" /> : <StageIcon kind={entry.id} />}</span>
                <span className={styles.timelineText}>
                  <strong>{entry.label}</strong>
                  <small>{stepState === 'active' ? 'Running…' : receipt ? `${receipt.status.toUpperCase()}${receipt.durationMs != null ? ` · ${(receipt.durationMs / 1000).toFixed(1)}s` : ''}` : 'Waiting…'}</small>
                </span>
                {index < timeline.length - 1 ? <span className={styles.timelineLink} aria-hidden="true" /> : null}
              </li>
            );
          })}
          <li data-state={state.runtime.status === 'running' ? 'done' : 'pending'}>
            <span className={styles.timelineNode}><StageIcon kind="runtime" /></span>
            <span className={styles.timelineText}><strong>Runtime Verify</strong><small>{state.runtime.status === 'running' ? 'Serving' : 'Pending…'}</small></span>
          </li>
        </ol>
        <Link className={styles.viewDetails} href="/build/pipeline">View Details →</Link>
        <button type="button" className={styles.refresh} disabled={busy} onClick={onRefresh}>{busy ? 'Measuring…' : 'Refresh host facts'}</button>
      </section>
      {launcherOpen ? <ProjectLauncher onClose={() => setLauncherOpen(false)} /> : null}
    </div>
  );
}
