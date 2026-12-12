'use client';

/**
 * Engineering workspace — one integrated stage.
 *
 * The reference composition (V5 · 03) is a single application workspace: a
 * workflow stepper, a live preview field, an engineering console and a
 * verification timeline. Every value on this screen is measured by an existing
 * KNOuX system — the workspace state, the project adapter, the host context
 * probe, the canonical model catalogue and the allowlisted verification
 * runner. Nothing here fabricates a session, a preview, a progress figure or a
 * green status.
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

/** The three device classes the reference exposes, mapped to real viewports. */
const DEVICES = [
  { id: 'desktop', label: 'Desktop', viewport: { id: 'desktop', label: 'DESKTOP', width: 1600, height: 1000 } },
  { id: 'tablet', label: 'Tablet', viewport: { id: 'tablet', label: 'TABLET', width: 768, height: 1024 } },
  { id: 'mobile', label: 'Mobile', viewport: { id: 'phone', label: 'PHONE', width: 390, height: 844 } },
] as const;

const IN_FLIGHT_STAGES = new Set(['RESOLVING', 'ROUTING', 'GENERATING']);

type Runner = { enabled: boolean; allowedTasks: string[]; message: string | null; loading: boolean };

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
  const [showPlan, setShowPlan] = useState(false);

  const stage = state.engineering.stage;
  const planning = IN_FLIGHT_STAGES.has(stage);
  const plan = state.engineering.plan;
  const host = context?.host ?? null;

  /** The runner answers whether it may run at all; a dead button is never shown. */
  useEffect(() => {
    // The runner sits behind the operator boundary. Probing it while the
    // workspace itself is unread would only manufacture a refusal, so the
    // control reports the boundary instead of asking for it.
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

  /** A real elapsed clock, and only while a real request is in flight. */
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
    const context3 = { project: state.project?.name ?? null, worktree: state.project?.root ?? null, branch: state.git?.branch ?? null, projectRef: state.projectRef, projectId: state.project?.id ?? null, headSha: state.git?.headSha ?? null };
    dispatch({ type: 'engineering/begin', requestId: request.id, context: context3, requested: { mode: state.ai.routingMode, profile: state.ai.generationProfile, providerId: state.ai.routingMode === 'manual' ? state.ai.providerId : null, modelId: state.ai.routingMode === 'manual' ? state.ai.modelId : null, buildMode: state.ai.buildMode } });
    setStartedAt(Date.now()); setNow(Date.now());
    record(`Engineering request submitted: ${requirement.slice(0, 120)}`);
    try {
      const { compileBuildIntent } = await import('@/lib/build/intent');
      const intent = compileBuildIntent(requirement);
      dispatch({ type: 'intent/compiled', intent });
      const messages = [{ role: 'user', content: planPrompt(intent, context3) }];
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
  const tools = context?.tools ?? [];
  const availableTools = tools.filter((tool) => tool.state === 'available').length;
  const gitFiles = state.git?.files ?? [];
  const changed = gitFiles.length;
  const stream = state.activity.slice(0, 40);

  const steps = [
    { id: 'plan', label: 'Plan', state: plan ? 'done' : planning ? 'active' : 'pending' },
    { id: 'generate', label: 'Generate', state: plan ? 'done' : stage === 'GENERATING' ? 'active' : 'pending' },
    { id: 'code', label: 'Code', state: state.workspace.openFiles.length ? 'active' : 'pending' },
    { id: 'test', label: 'Test', state: check('test')?.status === 'pass' ? 'done' : running === 'test' ? 'active' : 'pending' },
    { id: 'build', label: 'Build', state: check('build')?.status === 'pass' ? 'done' : running === 'build' ? 'active' : 'pending' },
    { id: 'review', label: 'Review', state: plan ? 'done' : 'pending' },
    { id: 'deploy', label: 'Deploy', state: state.adapter.capabilities['deploy.trigger'] === 'available' ? 'active' : 'pending' },
  ] as const;

  const timeline = [
    { label: 'Environment', state: host ? 'done' : busy ? 'active' : 'pending', note: host ? `${host.name} · ${host.architecture}` : busy ? 'MEASURING' : 'UNMEASURED' },
    { label: 'Dependencies', state: availableTools ? 'done' : context ? 'pending' : 'pending', note: context ? `${availableTools} / ${tools.length} tools in PATH` : 'UNKNOWN' },
    { label: 'Code generation', state: plan ? 'done' : planning ? 'active' : 'pending', note: planning ? stage : plan ? 'PLANNED' : 'IDLE' },
    { label: 'Tests', state: check('test')?.status === 'pass' ? 'done' : running === 'test' ? 'active' : 'pending', note: check('test')?.status ? check('test')!.status.toUpperCase() : 'NOT RUN' },
    { label: 'Build', state: check('build')?.status === 'pass' ? 'done' : running === 'build' ? 'active' : 'pending', note: check('build')?.status ? check('build')!.status.toUpperCase() : 'NOT RUN' },
    { label: 'Verification', state: checks.length ? 'done' : 'pending', note: checks.length ? `${checks.length} receipts at HEAD` : 'NO RECEIPTS' },
  ] as const;

  const clock = `${String(Math.floor(elapsed / 3600)).padStart(2, '0')}:${String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;

  return (
    <div className={styles.workspace} data-area={area}>
      <section className={styles.stepper} aria-label="Engineering workflow">
        <div className={styles.project}>
          <span className={styles.kicker}>PROJECT</span>
          <strong>{state.project?.name ?? 'NOT CONNECTED'}</strong>
          <small>{state.git?.branch ?? 'NO BRANCH'}{state.git?.headSha ? ` · ${state.git.headSha.slice(0, 7)}` : ''}</small>
        </div>
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li key={step.id} data-state={step.state}>
              <span className={styles.stepIndex}>{index + 1}</span>
              <span className={styles.stepLabel}>{step.label}</span>
            </li>
          ))}
        </ol>
        <div className={styles.status} data-stage={stage}>
          <span className={styles.kicker}>STATUS</span>
          <strong>{planning ? stage : plan ? 'PLANNED' : stage}</strong>
          <small>{startedAt === null ? 'NO ACTIVE REQUEST' : `Runtime ${clock}`}</small>
        </div>
      </section>

      <div className={styles.grid}>
        <section className={styles.preview} aria-label="Live preview">
          <header className={styles.panelHead}>
            <div>
              <strong>Live Preview</strong>
              <small>
                {state.runtime.url && !state.projectRef
                  ? `Running (${state.runtime.url.replace(/^https?:\/\//, '')})`
                  : state.runtime.blocker ?? 'No runtime URL measured for this deployment.'}
              </small>
            </div>
            <div className={styles.headActions}>
              <button type="button" onClick={() => dispatch({ type: 'preview/refresh' })}>Refresh</button>
              {state.runtime.url ? <a href={state.runtime.url} target="_blank" rel="noreferrer">Open ↗</a> : null}
            </div>
          </header>
          <div className={styles.devices} role="group" aria-label="Preview device">
            {DEVICES.map((device) => (
              <button
                key={device.id}
                type="button"
                aria-pressed={state.preview.viewport.id === device.viewport.id}
                onClick={() => dispatch({ type: 'preview/viewport', viewport: device.viewport })}
              >
                {device.label}
              </button>
            ))}
            <span className={styles.resolution}>{state.preview.viewport.width} × {state.preview.viewport.height}</span>
          </div>
          <div className={styles.browserBar} aria-hidden="true">
            <span className={styles.dots}><i /><i /><i /></span>
            <span className={styles.address}>
              {state.runtime.url && !state.projectRef ? `${state.runtime.url}${state.workspace.selectedRoute ?? '/'}` : 'no runtime measured · preview unavailable'}
            </span>
          </div>
          <div className={styles.previewBody}>
            {state.runtime.url && !state.projectRef ? (
              <PreviewSurface />
            ) : (
              <div className={styles.noRuntime}>
                <div className={styles.sigil} aria-hidden="true"><i /><i /><b /></div>
                <strong>No preview runtime measured</strong>
                <p>{state.runtime.blocker ?? 'This deployment reports no runtime URL for the preview field.'}</p>
                <div className={styles.noRuntimeActions}>
                  <button type="button" onClick={() => dispatch({ type: 'preview/refresh' })}>Re-measure</button>
                  <Link href="/build/terminal">Open terminal surface ↗</Link>
                  <Link href="/build/providers">Inspect providers ↗</Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className={styles.console} aria-label="AI generation and engineering console">
          <header className={styles.panelHead}>
            <div>
              <strong>AI Generation &amp; Engineering Console</strong>
              <small>{state.ai.routingMode === 'manual' ? 'Manual routing' : 'Automatic routing'} · {state.ai.generationProfile}</small>
            </div>
            <div className={styles.headActions}>
              <label className={styles.select}>
                <span>Agent</span>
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
                    {mode === 'max' ? 'MAX' : 'NORMAL'}
                  </button>
                ))}
              </div>
            </div>
          </header>

          <form className={styles.composer} onSubmit={(event) => void submit(event)}>
            <label className={styles.visuallyHidden} htmlFor="engineering-requirement">Describe what you want to build</label>
            <textarea
              id="engineering-requirement"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe the change this workspace should plan. Planning never writes to the project."
              rows={3}
            />
            <div className={styles.composerBar}>
              <div className={styles.chips}>
                {state.snapshot?.framework ? <span>{state.snapshot.framework}</span> : null}
                {state.snapshot?.packageManager ? <span>{state.snapshot.packageManager}</span> : null}
                {state.snapshot ? <span>{state.snapshot.routes.length} routes</span> : null}
                {state.snapshot ? <span>{state.snapshot.apiRoutes.length} API routes</span> : null}
                {state.snapshot ? <span>{state.snapshot.tests.length} test files</span> : null}
                {!state.snapshot ? <span>Project inventory unread</span> : null}
              </div>
              <div className={styles.composerActions}>
                <span className={styles.resolutionNote}>{resolved ? resolved.reason : 'Select an agent to resolve a real model.'}</span>
                <button type="submit" className={styles.primary} disabled={!prompt.trim() || planning}>{planning ? 'Generating…' : 'Send'}</button>
              </div>
            </div>
          </form>

          {tabs}

          <div className={styles.consoleBody}>
            {area === 'workspace' ? <CodeSurface /> : children}
          </div>

          <div className={styles.stream} aria-label="Generation stream" data-empty={!stream.length && !state.engineering.streamText}>
            <header>
              <strong>Generation Stream</strong>
              <small>{planning ? 'LIVE' : 'IDLE'} · {stream.length} recorded events</small>
            </header>
            <ol>
              {state.engineering.streamText ? <li data-live="true"><code>{state.engineering.streamText.slice(-160)}</code></li> : null}
              {stream.map((event) => (
                <li key={event.id}><time dateTime={event.at}>{event.at.slice(11, 19)}</time><span>{event.message}</span></li>
              ))}
              {!stream.length && !state.engineering.streamText ? <li><span>No operation has been recorded in this browser session.</span></li> : null}
            </ol>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.primary} disabled={!prompt.trim() || planning} onClick={(event) => { const form = event.currentTarget.closest('section')?.querySelector('form'); form?.requestSubmit(); }}>Run</button>
            <button type="button" disabled={!planning} onClick={cancel}>Pause</button>
            <button type="button" disabled={!plan} onClick={() => setShowPlan((value) => !value)}>{showPlan ? 'Hide plan' : 'Review'}</button>
            <button type="button" disabled={!activeRunner.enabled || running !== null} onClick={() => void runTask('test')}>{running === 'test' ? 'Testing…' : 'Test'}</button>
            <button type="button" disabled={!activeRunner.enabled || running !== null} onClick={() => void runTask('build')}>{running === 'build' ? 'Building…' : 'Build'}</button>
            <span className={styles.runnerNote}>
              {runner.loading ? 'Reading the verification runner…' : runner.enabled ? `Allowlisted runner: ${runner.allowedTasks.join(', ')}` : runner.message ?? 'Verification execution is disabled on this deployment.'}
            </span>
          </div>

          {showPlan && plan ? (
            <div className={styles.plan} aria-label="Engineering plan">
              <h2>Proposed plan</h2>
              <ul>{Object.entries(plan).filter(([, value]) => Array.isArray(value)).slice(0, 6).map(([section, value]) => (
                <li key={section}><strong>{section}</strong><span>{(value as string[]).slice(0, 2).join(' · ')}</span></li>
              ))}</ul>
              <Link href="/build">Open the full plan workspace ↗</Link>
            </div>
          ) : null}
          {runnerNote ? <p className={styles.runnerAlert} role="status">{runnerNote}</p> : null}
          {error ? <p className={styles.runnerAlert} role="alert">{error}</p> : null}
        </section>
      </div>

      <section className={styles.timeline} aria-label="Verification timeline">
        <ol>
          {timeline.map((entry) => (
            <li key={entry.label} data-state={entry.state}>
              <span className={styles.dot} aria-hidden="true" />
              <strong>{entry.label}</strong>
              <small>{entry.note}</small>
            </li>
          ))}
        </ol>
        <dl className={styles.metrics}>
          <div><dt>CPU</dt><dd>{host ? `${host.cores} cores` : 'UNKNOWN'}</dd></div>
          <div><dt>RAM</dt><dd>{host ? `${(host.freeRamBytes / 2 ** 30).toFixed(1)} / ${(host.ramBytes / 2 ** 30).toFixed(1)} GiB` : 'UNKNOWN'}</dd></div>
          <div><dt>FILES</dt><dd>{state.snapshot ? state.snapshot.files.length : 'UNKNOWN'}</dd></div>
          <div><dt>CHANGES</dt><dd>{state.git?.available ? `${changed} changed${state.git.ahead !== null ? ` · ${state.git.ahead}↑ ${state.git.behind ?? 0}↓` : ''}` : 'UNKNOWN'}</dd></div>
          <div><dt>WORKTREES</dt><dd>{context?.worktreeCount ?? 'UNKNOWN'}</dd></div>
          <div><dt>ACTIVITY</dt><dd>{state.activity.length}</dd></div>
          <div><dt>HOST</dt><dd>{host ? (busy ? 'MEASURING' : 'MEASURED') : busy ? 'MEASURING' : 'UNMEASURED'}</dd></div>
        </dl>
        <button type="button" className={styles.refresh} disabled={busy} onClick={onRefresh}>{busy ? 'Measuring…' : 'Refresh host facts'}</button>
      </section>
    </div>
  );
}
