'use client';

/**
 * Engineering workspace — owner-approved golden orbital identity.
 *
 * Visual redesign only: every value, handler and state source below is the
 * existing Engineering engine (workspace state, host context probe, canonical
 * model catalogue, prepare→stream→plan pipeline, allowlisted verification
 * runner). Gold (#fbbf24, the approved Providers accent) marks active execution,
 * selection and focus; violet remains the KNOUX atmosphere.
 */

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { EngineeringContext } from '@/lib/build/engineering-context';
import type { EngineeringSession } from '@/lib/build/engineering-plan';
import { planPrompt } from '@/lib/build/engineering-plan';
import { resolveExecutionMode } from '@/lib/build/execution-mode';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { useCanonicalModels } from '../generator/useCanonicalModels';
import { createGenerationRequestLock, generateEngineeringProposal } from './DevWorkspaceHome';
import { currentWorkspaceVerificationChecks } from './verification-results';
import styles from './engineering-workspace.module.css';

const PreviewSurface = dynamic(() => import('../surfaces/PreviewSurface').then((module) => module.PreviewSurface));
const CodeSurface = dynamic(() => import('../surfaces/CodeSurface').then((module) => module.CodeSurface));
const TerminalSurface = dynamic(() => import('../surfaces/CoreSurfaces').then((module) => module.TerminalSurface));

const DEVICES = [
  { id: 'desktop', label: 'Desktop', viewport: { id: 'desktop', label: 'DESKTOP', width: 1600, height: 1000 } },
  { id: 'tablet', label: 'Tablet', viewport: { id: 'tablet', label: 'TABLET', width: 768, height: 1024 } },
  { id: 'mobile', label: 'Mobile', viewport: { id: 'phone', label: 'PHONE', width: 390, height: 844 } },
] as const;

const LEFT_TABS = ['preview', 'editor', 'terminal', 'logs', 'output'] as const;
type LeftTab = (typeof LEFT_TABS)[number];
const LEFT_LABELS: Record<LeftTab, string> = { preview: 'Live Preview', editor: 'Editor', terminal: 'Terminal', logs: 'Logs', output: 'Output' };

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
  };
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[kind] ?? paths.check} />
    </svg>
  );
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
  const intelligence = useCanonicalModels();
  const requests = useRef(createGenerationRequestLock());
  const [prompt, setPrompt] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [runner, setRunner] = useState<Runner>({ enabled: false, allowedTasks: [], message: null, loading: true });
  const [running, setRunning] = useState<string | null>(null);
  const [runnerNote, setRunnerNote] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<LeftTab>('preview');
  const [resultTab, setResultTab] = useState<'result' | 'diff' | 'output'>('result');
  const previewBody = useRef<HTMLDivElement>(null);

  const stage = state.engineering.stage;
  const planning = IN_FLIGHT_STAGES.has(stage);
  const plan = state.engineering.plan;
  const host = context?.host ?? null;

  useEffect(() => {
    if (state.access !== 'granted') return;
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
  }, [state.access]);

  const activeRunner: Runner = state.access === 'granted'
    ? runner
    : { enabled: false, allowedTasks: [], message: 'Verification requires a signed-in operator on this deployment.', loading: state.access === 'unknown' };

  const [now, setNow] = useState(0);
  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);
  const elapsed = startedAt === null ? 0 : Math.max(0, Math.floor((now - startedAt) / 1000));

  const scope = `${state.projectRef ?? ''}|${state.git?.headSha ?? ''}`;
  const scopeRef = useRef(scope);
  useEffect(() => { scopeRef.current = scope; }, [scope]);

  const provider = state.ai.providers.find((candidate) => candidate.id === state.ai.providerId) ?? null;
  const resolved = provider ? resolveExecutionMode({ mode: state.ai.executionMode, providerId: provider.id, models: provider.models }) : null;
  const models = useMemo(
    () => intelligence.models.filter((model) => !state.ai.providerId || model.providerId === state.ai.providerId),
    [intelligence.models, state.ai.providerId],
  );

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
    setStartedAt(Date.now()); setNow(Date.now());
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

  const clock = `${String(Math.floor(elapsed / 3600)).padStart(2, '0')}:${String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
  const previewUrl = state.runtime.url && !state.projectRef ? `${state.runtime.url}${state.workspace.selectedRoute ?? '/'}` : null;

  const activitySteps = [
    { label: 'Preparing', state: planning ? 'done' : 'pending' },
    { label: 'Planning', state: stage === 'RESOLVING' || stage === 'ROUTING' ? 'active' : plan ? 'done' : 'pending' },
    { label: 'Generating', state: stage === 'GENERATING' ? 'active' : plan ? 'done' : 'pending' },
    { label: 'Streaming', state: state.engineering.streamText ? 'active' : plan ? 'done' : 'pending' },
    { label: 'Completed', state: plan ? 'done' : 'pending' },
  ] as const;

  return (
    <div className={styles.workspace} data-area={area}>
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
        <span className={styles.runtimeClock}>{startedAt === null ? 'NO ACTIVE REQUEST' : `RUNTIME ${clock}`}</span>
      </header>

      <ol className={styles.pipeline} aria-label="Engineering pipeline">
        {pipeline.map((step, index) => (
          <li key={step.id} data-state={step.state}>
            <span className={styles.pipelineNode}><StageIcon kind={step.state === 'done' ? 'check' : step.id} /></span>
            <span className={styles.pipelineText}><strong>{step.label}</strong><small>{step.description}</small></span>
            {index < pipeline.length - 1 ? <span className={styles.pipelineLink} aria-hidden="true" /> : null}
          </li>
        ))}
      </ol>

      <div className={styles.grid}>
        <section className={styles.preview} aria-label="Live preview">
          <div className={styles.panelTabs} role="tablist" aria-label="Preview workspace views">
            {LEFT_TABS.map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={leftTab === tab} onClick={() => setLeftTab(tab)}>
                {tab === 'preview' ? <StageIcon kind="runtime" /> : null}{LEFT_LABELS[tab]}
              </button>
            ))}
          </div>
          {leftTab === 'preview' ? (
            <>
              <div className={styles.browserBar}>
                <span className={styles.browserControls}>
                  <button type="button" aria-label="Reload preview" onClick={() => dispatch({ type: 'preview/refresh' })}>⟳</button>
                  <button type="button" aria-label="Fullscreen preview" onClick={() => { void previewBody.current?.requestFullscreen?.(); }}>⛶</button>
                </span>
                <span className={styles.address}>
                  {previewUrl ? <><i data-secure={previewUrl.startsWith('https://')} aria-hidden="true" />{previewUrl}{previewUrl.startsWith('https://') ? <em>Secure</em> : null}</> : 'no runtime measured · preview unavailable'}
                </span>
                <span className={styles.devices} role="group" aria-label="Preview device">
                  {DEVICES.map((device) => (
                    <button key={device.id} type="button" aria-pressed={state.preview.viewport.id === device.viewport.id} aria-label={device.label} onClick={() => dispatch({ type: 'preview/viewport', viewport: device.viewport })}>
                      {device.id === 'desktop' ? '🖥' : device.id === 'tablet' ? '▭' : '▯'}
                    </button>
                  ))}
                </span>
              </div>
              <div className={styles.previewBody} ref={previewBody}>
                {previewUrl ? (
                  <PreviewSurface />
                ) : (
                  <div className={styles.noRuntime}>
                    <div className={styles.sigil} aria-hidden="true"><i /><i /><b /></div>
                    <strong>No preview runtime measured</strong>
                    <p>{state.runtime.blocker ?? 'This deployment reports no runtime URL for the preview field.'}</p>
                    <div className={styles.noRuntimeActions}>
                      <button type="button" onClick={() => dispatch({ type: 'preview/refresh' })}>Re-measure</button>
                      <Link href="/build/terminal">Open terminal surface ↗</Link>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className={styles.previewBody}>
              {leftTab === 'editor' ? <CodeSurface /> : null}
              {leftTab === 'terminal' ? <TerminalSurface /> : null}
              {leftTab === 'logs' ? (
                <ol className={styles.logList}>
                  {stream.map((event) => <li key={event.id}><time dateTime={event.at}>{event.at.slice(11, 19)}</time><span>{event.message}</span></li>)}
                  {!stream.length ? <li><span>No operation has been recorded in this browser session.</span></li> : null}
                </ol>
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

        <section className={styles.console} aria-label="AI engineering console">
          <div className={styles.panelTabs} role="tablist" aria-label="Console views">
            <Link role="tab" aria-selected={area === 'console'} href="/build/engineering?area=console"><StageIcon kind="code" />AI Engineering Console</Link>
            <Link role="tab" aria-selected={area === 'workspace'} href="/build/engineering?area=workspace">Code Assistant</Link>
            <Link role="tab" aria-selected={area === 'agents'} href="/build/engineering?area=agents">Agent Builder</Link>
          </div>
          <div className={styles.consoleControls}>
            <label className={styles.select}>
              <span>KNOuX Agent</span>
              <select
                value={state.ai.defaultAgentId ?? ''}
                onChange={(event) => {
                  const agentId = event.target.value || null;
                  dispatch({ type: 'ai/default-agent', agentId });
                  if (agentId) dispatch({ type: 'ai/selection', providerId: agentId, modelId: null });
                }}
              >
                <option value="">First available</option>
                {state.ai.providers.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.displayName}</option>)}
              </select>
            </label>
            <label className={styles.select}>
              <span>Model</span>
              <select
                value={state.ai.modelId ?? ''}
                onChange={(event) => {
                  const modelId = event.target.value || null;
                  dispatch({ type: 'ai/routing-mode', mode: modelId ? 'manual' : 'auto' });
                  dispatch({ type: 'ai/selection', providerId: state.ai.providerId, modelId });
                }}
              >
                <option value="">Router decides</option>
                {models.map((model) => <option key={`${model.providerId}:${model.modelId}`} value={model.modelId}>{model.displayName ?? model.modelId}</option>)}
              </select>
            </label>
            <div className={styles.modes} role="group" aria-label="Execution mode">
              {(['default', 'max'] as const).map((mode) => (
                <button key={mode} type="button" aria-pressed={state.ai.executionMode === mode} onClick={() => dispatch({ type: 'ai/execution-mode', mode })}>
                  {mode === 'max' ? '♛ Max' : '⚡ Normal'}
                </button>
              ))}
            </div>
            <p className={styles.resolveNote} role="status">{resolved ? resolved.reason : 'Select an agent to resolve a real model.'}</p>
          </div>

          {area === 'console' ? (
            <>
              <form className={styles.composer} onSubmit={(event) => void submit(event)}>
                <label className={styles.visuallyHidden} htmlFor="engineering-requirement">Ask KNOUX to build, fix, or improve</label>
                <textarea
                  id="engineering-requirement"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="Ask KNOUX to build, fix, or improve…"
                  rows={3}
                />
                <div className={styles.quickActions}>
                  <button type="submit" disabled={!prompt.trim() || planning}><StageIcon kind="plan" />Plan</button>
                  <button type="button" disabled title="Code generation requires a trusted executor; planning proposes only."><StageIcon kind="code" />Generate Code</button>
                  <button type="button" disabled title="Issue fixing requires a trusted executor; planning proposes only."><StageIcon kind="test" />Fix Issues</button>
                  <button type="button" disabled={!activeRunner.enabled || running !== null} onClick={() => void runTask('test')} title={activeRunner.enabled ? 'Run the allowlisted test task' : activeRunner.message ?? 'Verification runner unavailable'}><StageIcon kind="test" />Run Tests</button>
                  <button type="button" disabled title="Deployment is triggered from the release center, not from planning."><StageIcon kind="deploy" />Deploy</button>
                  <button type="submit" className={styles.run} disabled={!prompt.trim() || planning}>{planning ? 'Running…' : '▶ Run'}</button>
                </div>
              </form>

              <div className={styles.activity} aria-label="Execution activity" data-live={planning}>
                <header><i aria-hidden="true" /><strong>{planning ? 'Agent is working…' : 'Execution idle'}</strong><small>{state.engineering.characters} characters streamed</small></header>
                <ol>
                  {activitySteps.map((step) => (
                    <li key={step.label} data-state={step.state}><span>{step.label}</span>{step.state === 'done' ? <em>✓</em> : step.state === 'active' ? <em data-spin>⟳</em> : <em>○</em>}</li>
                  ))}
                </ol>
                {state.engineering.streamText ? <code>{state.engineering.streamText.slice(-200)}</code> : null}
                {state.engineering.error ? <p role="alert">{state.engineering.error}</p> : null}
              </div>

              <div className={styles.result}>
                <div className={styles.resultTabs} role="tablist" aria-label="Result views">
                  {(['result', 'diff', 'output'] as const).map((tab) => (
                    <button key={tab} type="button" role="tab" aria-selected={resultTab === tab} onClick={() => setResultTab(tab)}>{tab === 'result' ? 'Result' : tab === 'diff' ? 'Diff' : 'Output'}</button>
                  ))}
                  <span className={styles.resultState} data-state={plan ? 'done' : 'pending'}>{plan ? '✓ Ready' : 'Waiting'}</span>
                </div>
                <div className={styles.resultBody}>
                  {resultTab === 'result' ? <CodeSurface /> : null}
                  {resultTab === 'diff' ? (
                    <ul className={styles.logList}>
                      {gitFiles.map((file) => <li key={file.path}><time>{file.state}</time><span>{file.path}</span></li>)}
                      {!gitFiles.length ? <li><span>{state.git?.available ? 'Working tree clean · 0 changes' : 'Git state unread on this deployment.'}</span></li> : null}
                    </ul>
                  ) : null}
                  {resultTab === 'output' ? (
                    <div className={styles.outputPane}>
                      {plan ? <ul>{Object.entries(plan).filter(([, value]) => Array.isArray(value)).slice(0, 6).map(([section, value]) => <li key={section}><strong>{section}</strong><span>{(value as string[]).slice(0, 2).join(' · ')}</span></li>)}</ul> : <p>No proposal output yet.</p>}
                    </div>
                  ) : null}
                </div>
              </div>
            </>
          ) : (
            <div className={styles.consoleBody}>{children}</div>
          )}

          {tabs}

          <div className={styles.actions}>
            <button type="button" className={styles.run} disabled={!prompt.trim() || planning} onClick={(event) => { const form = event.currentTarget.closest('section')?.querySelector('form'); form?.requestSubmit(); }}>Run</button>
            <button type="button" disabled={!planning} onClick={cancel}>Pause</button>
            <button type="button" disabled={!plan} onClick={() => setLeftTab('output')}>Review</button>
            <button type="button" disabled={!activeRunner.enabled || running !== null} onClick={() => void runTask('test')}>{running === 'test' ? 'Testing…' : 'Test'}</button>
            <button type="button" disabled={!activeRunner.enabled || running !== null} onClick={() => void runTask('build')}>{running === 'build' ? 'Building…' : 'Build'}</button>
            <span className={styles.runnerNote}>
              {activeRunner.loading ? 'Reading the verification runner…' : activeRunner.enabled ? `Allowlisted runner: ${activeRunner.allowedTasks.join(', ')}` : activeRunner.message ?? 'Verification execution is disabled on this deployment.'}
            </span>
          </div>
          {runnerNote ? <p className={styles.runnerAlert} role="status">{runnerNote}</p> : null}
          {error ? <p className={styles.runnerAlert} role="alert">{error}</p> : null}
        </section>

        <aside className={styles.intelligence} aria-label="Project intelligence">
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

      <section className={styles.timeline} aria-label="Verification timeline">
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
    </div>
  );
}
