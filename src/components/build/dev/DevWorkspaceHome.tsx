'use client';

import { GeneratedProjectExecution } from '../generator/GeneratedProjectExecution';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRef, useState, type CSSProperties, type FormEvent, useEffect, useLayoutEffect } from 'react';
import type { NormalizedModel } from '@/lib/ai/types';
import type { BuildIntent } from '@/lib/build/types';
import type { EngineeringSession } from '@/lib/build/engineering-plan';
import { summariseIntent } from '@/lib/build/intent-summary';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { BuildWorkspaceHeader } from '../workspace/BuildWorkspaceHeader';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { workspaceFacts } from './workspace-facts';
import { useCanonicalModels } from '../generator/useCanonicalModels';
import { ComposerModelPicker } from '../generator/ComposerModelPicker';
import { GenerationProfileRail } from '../generator/GenerationProfileRail';
import { ModelControlsPanel } from '../generator/ModelControlsPanel';
import { SplitView } from '../generator/SplitView';
import { PlanSystemMap } from '../generator/PlanSystemMap';
import { GenerationMonitor, GenerationLifecycleRail, generationCheckoutScope, scopeTransition, scopedEngineeringSession } from '../generator/GenerationMonitor';
import type { DashboardActivity } from './BuildDashboard';
import { IntelligenceStrip } from '../generator/IntelligenceStrip';
import { PreviewGuideDialog, usePreviewGuide } from '../generator/PreviewOnboarding';
import previewStyles from '../generator/preview-workspace.module.css';
import { profileToControls } from '@/lib/build/profile';
import styles from '../generator/generator.module.css';
import { consumePlanStream, parseEngineeringPlan, canFallbackPlanError, PlanStreamError, ENGINEERING_PLAN_SYSTEM, PLAN_SECTIONS, planPrompt, type EngineeringPlan, type EngineeringStage } from '@/lib/build/engineering-plan';
import { KNOUX_BUILD_MODES, KNOUX_MODE_LABELS, KNOUX_MODE_DESCRIPTIONS, PRO_ROLES, proRoleSystem, proRolePrompt, initialProRoleRuns, aggregateProRuns, assertFinalProPlan, type ProRoleRun } from '@/lib/build/knoux-modes';
import { QUICK_INTENTS } from './quick-intents';
import { ExecutionModeControl } from '../workspace/ExecutionModeControl';
import { PREFERENCES_KEY } from '@/lib/build/preferences';
import { BuildStudio } from '../r3/BuildStudio';
import { BuildDashboard, type DashboardPlatform, type DashboardStage, type DashboardTarget, type DashboardTemplate, type DashboardTone } from './BuildDashboard';
import { currentWorkspaceVerificationChecks } from './verification-results';
import dashStyles from './build-dashboard.module.css';

const Preview = dynamic(() => import('../surfaces/PreviewSurface').then((mod) => mod.PreviewSurface));
const Code = dynamic(() => import('../surfaces/CodeSurface').then((mod) => mod.CodeSurface));
const Registry = dynamic(() => import('./ProductMachine').then((mod) => mod.ProductMachine));
const Launcher = dynamic(() => import('./ProjectLauncher').then((mod) => mod.ProjectLauncher));

const INTENT_ICON_PATHS: Record<string, string> = {
  'WEB APP': 'M8 6l-5 6 5 6M16 6l5 6-5 6M13 4l-2 16',
  'DESKTOP APP': 'M3 5h18v11H3zM9 20h6M12 16v4',
  ANDROID: 'M7 9h10v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM7 9a5 5 0 0 1 10 0M4 10v5M20 10v5M9 19v2M15 19v2',
  'SYSTEM TOOL': 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1',
};

/** The workspace modes, in the language of the site. */
const VIEW_LABELS: Record<'build' | 'preview' | 'code' | 'registry', readonly [string, string]> = {
  build: ['BUILD', 'بناء'],
  preview: ['PREVIEW', 'معاينة'],
  code: ['CODE', 'شفرة'],
  registry: ['REGISTRY', 'السجل'],
};

function IntentIcon({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={INTENT_ICON_PATHS[label] ?? INTENT_ICON_PATHS['WEB APP']} />
    </svg>
  );
}

type GenerationRequest = { id: string; scope: string; controller: AbortController };

/** Acquired before the first await; an old finally can never release a newer lock. */
export function createGenerationRequestLock() {
  let active: GenerationRequest | null = null;
  return {
    start(scope: string) {
      if (active) return null;
      active = { id: crypto.randomUUID(), scope, controller: new AbortController() };
      return active;
    },
    peek: () => active,
    isCurrent: (request: GenerationRequest, scope: string) => active === request && request.scope === scope && !request.controller.signal.aborted,
    /**
     * Re-points a live request at the scope the workspace now knows.
     *
     * The workspace reads its own checkout in the background. A request made
     * before that read belongs to the checkout the workspace has just
     * measured — it is not about another one — so it continues instead of
     * being cancelled by the workspace's own first measurement.
     */
    rebind(request: GenerationRequest, scope: string) {
      if (!request || active !== request) return null;
      request.scope = scope;
      return request;
    },
    cancel(request = active) {
      if (!request || active !== request) return null;
      active = null;
      request.controller.abort();
      return request;
    },
    finish(request: GenerationRequest) { if (active === request) active = null; },
  };
}

type PlanTransport = (url: string, body: unknown) => Promise<Response>;
type PlanRuntime = { decision: { selected?: { providerId: string; modelId: string }; reasons: string[]; fallbackChain?: { providerId: string; modelId: string }[]; blocker?: string | null }; state?: string };

/** Resolve the canonical runtime for one pass. Shared by Standard and every PRO role. */
export async function resolvePlanRuntime({ post, requirement, mode, profile, manualSelection, update }: {
  post: PlanTransport;
  requirement: string;
  mode: 'auto' | 'manual';
  profile: NonNullable<EngineeringSession['requested']>['profile'];
  manualSelection: { providerId: string | null; modelId: string | null };
  update: (patch: Partial<EngineeringSession>) => void;
}): Promise<{ runtime: PlanRuntime; selected: { providerId: string; modelId: string } } | null> {
  const prepared = await post('/api/build/ai/prepare', { prompt: requirement, mode, generationProfile: profile, manualSelection });
  if (prepared.status === 401 || prepared.status === 403) { update({ stage: 'AUTH_REQUIRED', error: 'Sign in with an authorized Build account to use the provider runtime.' }); return null; }
  if (!prepared.ok) throw new Error(prepared.status === 400 ? 'Select a discovered provider/model for MANUAL routing.' : 'The canonical provider runtime could not resolve this request.');
  const runtime = await prepared.json() as PlanRuntime;
  if (!runtime.decision?.selected) { update({ stage: runtime.state === 'CONFIG_REQUIRED' ? 'CONFIG_REQUIRED' : 'PROVIDER_BLOCKED', error: runtime.decision?.blocker ?? 'No runtime-eligible provider is available.' }); return null; }
  return { runtime, selected: runtime.decision.selected };
}

/** One bounded provider pass with the existing stream-first, canonical-fallback contract. */
export async function executePlanPass({ post, runtime, selected, mode, profile, models, system, messages, isCurrent, update, record }: {
  post: PlanTransport;
  runtime: PlanRuntime;
  selected: { providerId: string; modelId: string };
  mode: 'auto' | 'manual';
  profile: NonNullable<EngineeringSession['requested']>['profile'];
  models: NormalizedModel[];
  system: string;
  messages: { role: string; content: string }[];
  isCurrent: () => boolean;
  update: (patch: Partial<EngineeringSession>) => void;
  record: (message: string) => void;
}): Promise<{ plan: EngineeringPlan; terminal: NonNullable<EngineeringSession['measurement']> }> {
  const selectedModel = models.find((model) => model.providerId === selected.providerId && model.modelId === selected.modelId);
  const controls = profileToControls(profile, selectedModel).controls;
  const stream = await post('/api/build/ai/stream', { ...selected, generationProfile: profile, system, messages, controls });
  if (stream.status === 401 || stream.status === 403) throw new PlanStreamError('The runtime refused access. No plan was generated.', 'AUTHENTICATION');
  if (!stream.ok || !stream.body) throw new Error('The provider stream could not be opened.');
  update({ stage: 'GENERATING' });
  try {
    const result = await consumePlanStream(stream.body, (characters) => { if (isCurrent()) update({ characters }); }, (draftPlan) => { if (isCurrent()) update({ draftPlan }); }, (streamText) => { if (isCurrent()) update({ streamText }); });
    record(`Engineering plan generated by ${selected.providerId}/${selected.modelId}. No project mutations.`);
    return { plan: result.plan, terminal: result.terminal };
  } catch (cause) {
    if (cause instanceof Error && cause.name === 'AbortError') throw cause; // Cancellation must never charge a fallback.
    const alternatives = runtime.decision.fallbackChain;
    if (mode === 'manual' || !alternatives?.length || !canFallbackPlanError(cause)) throw cause;
    const [primary, ...fallbackChain] = alternatives;
    update({ draftPlan: null, streamText: '' });
    const response = await post('/api/build/ai/generate', { ...primary, fallbackChain, generationProfile: profile, system, messages, controls });
    if (!response.ok) throw new Error('The canonical fallback runtime refused this request.');
    const result = await response.json();
    if (!result.ok || !result.actualProviderId || !result.routedModelId) throw new Error(result.error?.safeMessage ?? 'No eligible fallback completed the plan.');
    const artifact = parseEngineeringPlan(result.text);
    update({ selection: { ...selected, reasons: [...runtime.decision.reasons, `Requested ${selected.providerId}/${selected.modelId}. Streaming failed; canonical generation fallback used ${result.actualProviderId}/${result.routedModelId}; actual model ${result.actualModelId ?? 'UNKNOWN'}. ${1 + (result.fallbackCount ?? 0)} fallback attempts.`] } });
    record(`Engineering plan generated by fallback ${result.actualProviderId}/${result.actualModelId}. Requested ${selected.providerId}/${selected.modelId}. No project mutations.`);
    return { plan: artifact, terminal: result };
  }
}

/** The shipped request pipeline, also exercised with deferred transports in tests. */
export async function generateEngineeringProposal({ request, requirement, mode, profile, manualSelection, models, messages, isCurrent, update, record }: {
  request: GenerationRequest;
  requirement: string;
  mode: 'auto' | 'manual';
  profile: NonNullable<EngineeringSession['requested']>['profile'];
  manualSelection: { providerId: string | null; modelId: string | null };
  models: NormalizedModel[];
  messages: { role: string; content: string }[];
  isCurrent: () => boolean;
  update: (patch: Partial<EngineeringSession>) => void;
  record: (message: string) => void;
}) {
  const signal = request.controller.signal;
  const assertCurrent = () => { if (!isCurrent() || signal.aborted) throw new DOMException('Planning request cancelled or superseded.', 'AbortError'); };
  const post = async (url: string, body: unknown) => {
    assertCurrent();
    const response = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal });
    assertCurrent();
    return response;
  };
  try {
    const resolved = await resolvePlanRuntime({ post, requirement, mode, profile, manualSelection, update });
    if (!resolved) return;
    assertCurrent();
    const { runtime, selected } = resolved;
    update({ selection: { ...selected, reasons: runtime.decision.reasons }, stage: 'ROUTING' });
    // A fallback pass rewrites the selection evidence; keep it so the terminal
    // patch lands the proposal and its routing evidence together.
    let fallbackSelection: EngineeringSession['selection'] = null;
    const passUpdate = (patch: Partial<EngineeringSession>) => { if (patch.selection) fallbackSelection = patch.selection; update(patch); };
    const { plan, terminal } = await executePlanPass({ post, runtime, selected, mode, profile, models, system: ENGINEERING_PLAN_SYSTEM, messages, isCurrent, update: passUpdate, record });
    assertCurrent();
    update({ ...(fallbackSelection ? { selection: fallbackSelection } : {}), plan, measurement: terminal, stage: 'PLANNED', execution: null });
  } catch (cause) {
    if (!isCurrent() || signal.aborted) return;
    if ((cause instanceof Error && cause.name === 'AbortError') || (cause instanceof PlanStreamError && cause.category === 'ABORTED')) { update({ stage: 'CANCELLED', error: null }); return; }
    update({ stage: cause instanceof PlanStreamError && cause.category === 'AUTHENTICATION' ? 'AUTH_REQUIRED' : 'PROVIDER_BLOCKED', error: cause instanceof Error ? cause.message : 'Planning failed.' });
  }
}

/**
 * KNOUX PRO — five sequential role passes through the SAME canonical engine.
 * Each role is one measured provider request; a failed role halts the chain
 * and the last complete proposal is retained honestly. No fabricated progress:
 * the ledger only advances on real terminal measurements.
 */
export async function generateProProposal({ request, requirement, intent, context, mode, profile, manualSelection, models, isCurrent, update, record }: {
  request: GenerationRequest;
  requirement: string;
  intent: BuildIntent;
  context: { project: string | null; worktree: string | null; branch: string | null };
  mode: 'auto' | 'manual';
  profile: NonNullable<EngineeringSession['requested']>['profile'];
  manualSelection: { providerId: string | null; modelId: string | null };
  models: NormalizedModel[];
  isCurrent: () => boolean;
  update: (patch: Partial<EngineeringSession>) => void;
  record: (message: string) => void;
}) {
  const signal = request.controller.signal;
  const assertCurrent = () => { if (!isCurrent() || signal.aborted) throw new DOMException('Planning request cancelled or superseded.', 'AbortError'); };
  const post = async (url: string, body: unknown) => {
    assertCurrent();
    const response = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal });
    assertCurrent();
    return response;
  };
  const runs = initialProRoleRuns();
  const publishRuns = () => update({ proRuns: runs.map((run) => ({ ...run })) });
  let plan: EngineeringPlan | null = null;
  let characters = 0;
  const patchRun = (index: number, patch: Partial<ProRoleRun>) => { runs[index] = { ...runs[index], ...patch }; publishRuns(); };
  publishRuns();
  try {
    for (let index = 0; index < PRO_ROLES.length; index++) {
      const role = PRO_ROLES[index];
      assertCurrent();
      patchRun(index, { status: 'PENDING', error: null });
      const resolved = await resolvePlanRuntime({ post, requirement, mode, profile, manualSelection, update });
      if (!resolved) { patchRun(index, { status: 'FAILED', error: 'The canonical runtime could not resolve this role.' }); return; }
      assertCurrent();
      const { runtime, selected } = resolved;
      update({ selection: { ...selected, reasons: [...runtime.decision.reasons, `KNOUX PRO pass ${index + 1}/${PRO_ROLES.length} · ${role}`] }, stage: 'ROUTING' });
      patchRun(index, { providerId: selected.providerId, modelId: selected.modelId });
      const messages = [{ role: 'user', content: proRolePrompt(role, intent, context, plan ?? undefined) }];
      const passUpdate = (patch: Partial<EngineeringSession>) => {
        if (!isCurrent()) return;
        if (typeof patch.characters === 'number') update({ characters: characters + patch.characters });
        const { characters: _characters, ...rest } = patch;
        if (Object.keys(rest).length) update(rest);
      };
      try {
        const result = await executePlanPass({ post, runtime, selected, mode, profile, models, system: proRoleSystem(role), messages, isCurrent, update: passUpdate, record });
        assertCurrent();
        plan = result.plan;
        const terminal = result.terminal;
        characters = Object.values(result.plan).reduce((total, value) => total + (Array.isArray(value) ? value.join('\n').length : 0), characters);
        patchRun(index, { status: 'COMPLETE', providerId: terminal.actualProviderId ?? selected.providerId, modelId: terminal.actualModelId ?? selected.modelId, latencyMs: terminal.latencyMs ?? null, usage: terminal.usage ?? null, error: null });
        update({ plan: result.plan, measurement: terminal, draftPlan: null, streamText: '' });
        record(`KNOUX PRO ${role} pass completed by ${terminal.actualProviderId ?? selected.providerId}/${terminal.actualModelId ?? selected.modelId}. No project mutations.`);
      } catch (cause) {
        if (!isCurrent() || signal.aborted) throw cause;
        if (cause instanceof Error && cause.name === 'AbortError') throw cause;
        if (cause instanceof PlanStreamError && cause.category === 'ABORTED') throw cause;
        const message = cause instanceof Error ? cause.message : 'Role pass failed.';
        patchRun(index, { status: 'FAILED', error: message });
        update({ stage: cause instanceof PlanStreamError && cause.category === 'AUTHENTICATION' ? 'AUTH_REQUIRED' : 'PROVIDER_BLOCKED', error: `KNOUX PRO ${role} pass failed: ${message}${plan ? ' The last complete proposal is retained.' : ''}` });
        return;
      }
    }
    assertCurrent();
    if (!plan) throw new Error('The PRO chain produced no proposal.');
    // The Reviewer artifact re-enters through the same parser the reducer
    // enforces; a malformed final never reaches PLANNED.
    const finalPlan = assertFinalProPlan(plan);
    const totals = aggregateProRuns(runs);
    update({ plan: finalPlan, stage: 'PLANNED', execution: null, measurement: { latencyMs: totals.latencyMs, usage: totals.usage, actualProviderId: runs.at(-1)?.providerId ?? null, actualModelId: runs.at(-1)?.modelId ?? null } });
    record(`KNOUX PRO chain complete: ${totals.completed}/${totals.total} measured passes. No project mutations.`);
  } catch (cause) {
    const cancelled = signal.aborted || (cause instanceof Error && cause.name === 'AbortError') || (cause instanceof PlanStreamError && cause.category === 'ABORTED');
    if (cancelled) {
      const active = runs.findIndex((run) => run.status === 'PENDING');
      if (active >= 0) runs[active] = { ...runs[active], status: 'CANCELLED' };
      update({ proRuns: runs.map((run) => ({ ...run })), stage: 'CANCELLED', error: null });
      return;
    }
    if (!isCurrent()) return;
    update({ stage: cause instanceof PlanStreamError && cause.category === 'AUTHENTICATION' ? 'AUTH_REQUIRED' : 'PROVIDER_BLOCKED', error: cause instanceof Error ? cause.message : 'Planning failed.' });
  }
}

/* ========================================================================
   Build Studio panels — Source / Console / Artifacts / Logs.
   Each panel renders real workspace state; nothing is fabricated.
   ======================================================================== */

function relativeTime(iso: string): string {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return 'TIME UNKNOWN';
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function ConsolePanel({ t, streamText, characters, selection }: {
  t: (english: string, arabic: string) => string;
  streamText: string;
  characters: number;
  selection: { providerId?: string | null; modelId?: string | null; reasons?: string[] } | null;
}) {
  const hasOutput = streamText.trim().length > 0 || characters > 0;
  return (
    <section className={previewStyles.studioPanel} aria-label={t('Console output', 'مخرجات وحدة التحكم')}>
      <div className={previewStyles.panelBody}>
        {hasOutput ? (
          <div className={previewStyles.consoleOutput}>
            <pre aria-live="polite">{streamText || 'No provider stream received yet. Start a plan to see output here.'}</pre>
            {characters > 0 && <span className={previewStyles.consoleMeta}>{characters.toLocaleString()} characters received · routed to {selection?.providerId ?? '—'} / {selection?.modelId ?? '—'}</span>}
          </div>
        ) : (
          <div className={previewStyles.consoleEmpty}>
            <span aria-hidden="true">▧</span>
            <p>Console output appears here during planning.</p>
            <p className={previewStyles.consoleHint}>Provider stream, plan characters and routing evidence are captured live.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function ArtifactsPanel({ t, plan, onReview }: { t: (english: string, arabic: string) => string; plan: EngineeringPlan | null; onReview: () => void }) {
  const visibleSections = plan ? PLAN_SECTIONS.filter((section) => plan[section].length) : [];
  const generatedProject = plan?.generatedProject;
  return (
    <section className={previewStyles.studioPanel} aria-label={t('Plan artifacts', 'مقتطفات الخطة')}>
      <div className={previewStyles.panelBody}>
        {plan ? (
          <div className={previewStyles.artifactsContent}>
            <p className={previewStyles.artifactsSummary}>{visibleSections.length} validated sections · {visibleSections.slice(0, 3).map((s) => `${s.replaceAll('_', ' ')} (${plan[s].length} items)`).join(' · ')}</p>
            {generatedProject ? (
              <div className={previewStyles.artifactsProject}>
                <strong>Untitled project</strong>
                <p>{generatedProject.files.length} proposed files · {generatedProject.files.reduce((sum, file) => sum + new TextEncoder().encode(file.content).byteLength, 0)} bytes</p>
                {generatedProject.files.slice(0, 8).map((file) => (
                  <div key={file.path} className={previewStyles.artifactsFile}>
                    <span>{file.path}</span>
                    <span className={previewStyles.artifactsFileSize}>{new TextEncoder().encode(file.content).byteLength} bytes</span>
                  </div>
                ))}
                {(generatedProject.files.length ?? 0) > 8 && <span className={previewStyles.artifactsMore}>+ {generatedProject.files.length - 8} more files</span>}
              </div>
            ) : null}
            <button type="button" className={previewStyles.artifactsReview} onClick={onReview}>
              {t('Review full plan', 'راجع الخطة الكاملة')}
            </button>
          </div>
        ) : (
          <div className={previewStyles.artifactsEmpty}>
            <span aria-hidden="true">⌘</span>
            <p>No engineering proposal has been generated yet.</p>
            <p className={previewStyles.artifactsHint}>Use the composer below to generate a plan, then its artifacts appear here.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function LogsPanel({ t, activity }: { t: (english: string, arabic: string) => string; activity: readonly DashboardActivity[] }) {
  return (
    <section className={previewStyles.studioPanel} aria-label={t('Activity log', 'سجل الأنشطة')}>
      <div className={previewStyles.panelBody}>
        {activity.length ? (
          <ul className={previewStyles.logsList}>
            {activity.slice(0, 20).map((entry) => (
              <li key={entry.id} className={previewStyles.logItem}>
                <span className={previewStyles.logTime}>{relativeTime(entry.at)}</span>
                <span className={previewStyles.logMessage}>{entry.message}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className={previewStyles.logsEmpty}>
            <span aria-hidden="true">▫</span>
            <p>No activity has been recorded in this session.</p>
            <p className={previewStyles.logsHint}>Events appear only after a real workspace read, route or request.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function DevWorkspaceHome({ registryCount, templates = [] }: { registryCount?: number; templates?: readonly DashboardTemplate[] }) {
  const { state, dispatch } = useBuildWorkspace();
  const [draftOverride, setDraftOverride] = useState<string | null>(null);
  const [launcherOpen, setLauncherOpen] = useState(false);
  // The R3 shell's "New build" button is docked in the sidebar, so it opens
  // this same real launcher through one explicit event.
  useEffect(() => {
    const onOpen = () => setLauncherOpen(true);
    window.addEventListener('knoux:r3-launcher', onOpen);
    return () => window.removeEventListener('knoux:r3-launcher', onOpen);
  }, []);
  const surface = state.workspace.activeSurface;
  const view = surface === 'preview' || surface === 'code' ? surface : surface === 'data' ? 'registry' : 'build';
  const setView = (view: 'build' | 'preview' | 'code' | 'registry') => dispatch({ type: 'surface/active', surface: view === 'build' ? 'genesis' : view === 'registry' ? 'data' : view });
  const input = useRef<HTMLTextAreaElement>(null);
  const planPanel = useRef<HTMLElement>(null);
  const draft = draftOverride ?? state.intent?.rawInput ?? '';
const facts = workspaceFacts(state, { registryCount });
  const language = useSiteLanguage();
  const translate = (english: string, arabic: string) => resolveRouteCopy(language, english, arabic);
  const previewGuide = usePreviewGuide(view === 'preview');
  const scope = generationCheckoutScope(state);
  const currentScope = useRef(scope);
  const [requests] = useState(createGenerationRequestLock);
  const engineering = scopedEngineeringSession(state);
  const { stage, plan, draftPlan, streamText, requested, error: planError, selection, characters, measurement } = engineering;
  const setStage = (stage: EngineeringStage) => { if (engineering.requestId) dispatch({ type: 'engineering/update', requestId: engineering.requestId, patch: { stage } }); };
  /**
   * The checkout scope guards the request, and it must not fire on the
   * workspace's own first measurement.
   *
   * The workspace reads its project, its branch and its commit in the
   * background. When those facts arrive, the scope changes — and a request
   * that was made a moment earlier was cancelled by the reading of the
   * facts, with "Request aborted" as the only explanation. A request made
   * before the workspace knew its checkout is re-pointed at what is now
   * known and continues; a request made in a different checkout is
   * cancelled.
   */
  const scopeRef = useRef(scope);
  useLayoutEffect(() => {
    const previous = scopeRef.current;
    scopeRef.current = scope;
    currentScope.current = scope;
    const request = requests.peek();
    if (!request || request.scope !== previous) return;
    const transition = scopeTransition(previous, scope);
    if (transition === 'same') return;
    if (transition === 'discovery') { requests.rebind(request, scope); return; }
    if (requests.cancel(request)) {
      dispatch({ type: 'engineering/update', requestId: request.id, patch: { stage: 'CANCELLED', error: null } });
    }
  }, [scope, requests, dispatch]);
  // Leaving the workspace cancels a request that is still running — and only
  // that. The scope itself is not a reason: it is read above, and a change of
  // the checkout is handled there.
  useLayoutEffect(() => () => {
    const request = requests.peek();
    if (request && requests.cancel(request)) {
      dispatch({ type: 'engineering/update', requestId: request.id, patch: { stage: 'CANCELLED', error: null } });
    }
  }, [requests, dispatch]);

  function cancelPlanning() {
    const request = requests.peek();
    if (!request || !requests.isCurrent(request, currentScope.current)) return;
    requests.cancel(request);
    dispatch({ type: 'engineering/update', requestId: request.id, patch: { stage: 'CANCELLED', error: null } });
  }
  const intelligence = useCanonicalModels();
  const chosenModel = intelligence.models.find((model) => model.providerId === (selection?.providerId ?? state.ai.providerId) && model.modelId === (selection?.modelId ?? state.ai.modelId)) ?? null;
  const planning = ['RESOLVING', 'ROUTING', 'GENERATING'].includes(stage);

  const [showSplitView, setShowSplitView] = useState(false);
  const [expandedPreview, setExpandedPreview] = useState(false);
  const [previewWidth, setPreviewWidth] = useState(45);
  const [_compactPanel, _setCompactPanel] = useState<'preview' | 'generation'>('preview');
  const [_workspaceTool, _setWorkspaceTool] = useState<'generation' | 'source'>('generation');
  const [studioPanel, setStudioPanel] = useState<'source' | 'console' | 'artifacts' | 'logs'>('source');

  const handleModelSelect = (model: NormalizedModel) => {
    dispatch({ type: 'ai/routing-mode', mode: 'manual' });
    dispatch({ type: 'ai/selection', providerId: model.providerId, modelId: model.modelId });
  };

  const handleSetAuto = () => {
    dispatch({ type: 'ai/routing-mode', mode: 'auto' });
  };

  const modelPicker = (
    <ComposerModelPicker
      models={intelligence.models}
      providers={intelligence.providers}
      selected={state.ai.routingMode === 'manual' && state.ai.providerId && state.ai.modelId ? { providerId: state.ai.providerId, modelId: state.ai.modelId } : null}
      routingMode={state.ai.routingMode}
      onSelect={handleModelSelect}
      onSetAuto={handleSetAuto}
      disabled={planning}
      loading={intelligence.loading}
      error={intelligence.error}
    />
  );

  /*
   * Dashboard projections. Every value is derived from a measured fact: the
   * adapter snapshot, the workspace Git read, the verification results and the
   * integration inventory. Nothing here is a sample, and no state is promoted
   * to "ready" without evidence.
   */
  const verificationChecks = currentWorkspaceVerificationChecks(state);
  const verificationPasses = verificationChecks.filter((check) => check.status === 'pass').length;
  const allChecksPass = verificationChecks.length > 0 && verificationPasses === verificationChecks.length;
  const dashboardJourney: DashboardStage[] = [
    { id: 'create', label: 'Create Project', detail: state.project ? 'CONNECTED' : 'NOT CONNECTED', state: state.project ? 'complete' : 'pending' },
    { id: 'develop', label: 'Develop & Enhance', detail: plan ? 'PROPOSAL READY' : planning ? stage : 'NO PROPOSAL YET', state: plan ? 'complete' : planning ? 'active' : 'pending' },
    { id: 'verify', label: 'Test & Verify', detail: verificationChecks.length ? `${verificationPasses}/${verificationChecks.length} CHECKS PASS` : 'NOT RUN', state: allChecksPass ? 'complete' : verificationChecks.length ? 'active' : 'unavailable' },
    { id: 'ship', label: 'Build & Deploy', detail: facts.deployment, state: 'unavailable' },
  ];
  const dashboardPlatforms: DashboardPlatform[] = (state.integrations?.platforms ?? []).map((platform) => {
    const states = platform.facts.map((fact) => fact.state);
    const counts = states.reduce<Record<string, number>>((tally, state_) => { tally[state_] = (tally[state_] ?? 0) + 1; return tally; }, {});
    const tone: DashboardTone = states.includes('available') || states.includes('configured')
      ? 'ok'
      : states.length && states.every((value) => value === 'blocked') ? 'bad' : 'warn';
    const status = states.includes('available') ? 'AVAILABLE' : states.includes('configured') ? 'CONFIGURED' : tone === 'bad' ? 'BLOCKED' : 'UNMEASURED';
    const summary = Object.entries(counts).map(([key, value]) => `${value} ${key}`).join(' · ');
    return { id: platform.id, label: platform.label, status, tone, detail: summary || 'No capability facts recorded.' };
  });
  const dashboardTargets: DashboardTarget[] = [
    { id: 'windows', label: 'Windows', ext: '.exe', status: 'UNAVAILABLE', tone: 'warn', note: 'No packaging adapter' },
    { id: 'android', label: 'Android', ext: '.apk', status: 'UNAVAILABLE', tone: 'warn', note: 'No packaging adapter' },
    { id: 'web', label: 'Web', ext: 'Next.js deployment', status: 'FRAMEWORK TARGET', tone: 'ok', note: 'no artifact claimed', href: '/build/deployments' },
  ];
  const dashboardFacts = {
    project: facts.project,
    branch: state.git?.branch ?? 'UNKNOWN',
    head: state.git?.headSha ? state.git.headSha.slice(0, 10) : 'UNKNOWN',
    environment: facts.environment,
    runtime: facts.runtime,
    provider: facts.provider,
    verification: facts.verification,
    deployment: facts.deployment,
  };
  const assistantIntents = QUICK_INTENTS.map((item) => ({ label: item.label, prompt: item.prompt }));
  const assistantComposer = (
    <div className={dashStyles.composerShell}>
      {modelPicker}
      <form onSubmit={(event) => void compile(event)}>
        <label className="dev-visually-hidden" htmlFor="dev-intent-input">Describe what you want to build</label>
        <textarea
          ref={input}
          id="dev-intent-input"
          maxLength={16000}
          disabled={planning}
          value={draft}
          onChange={(event) => setDraftOverride(event.target.value)}
          onInput={(event) => { const target = event.target as HTMLTextAreaElement; target.style.height = 'auto'; target.style.height = `${Math.max(target.scrollHeight, 72)}px`; }}
          placeholder="Describe what you want to build…"
          rows={3}
        />
        <div className={dashStyles.sendRow}>
          <span className={dashStyles.sendNote}>{state.ai.routingMode === 'auto' ? 'AUTO · RouterV2 resolves' : 'MANUAL · exact model, no fallback'}</span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {planning ? <button type="button" className={previewStyles.cancelButton} onClick={cancelPlanning}>{translate('Cancel planning', 'إلغاء التخطيط')}</button> : null}
            <button type="submit" className={dashStyles.goldButton} disabled={!draft.trim() || planning} aria-label="Generate engineering plan" title="Generate a plan with the canonical provider runtime">
              <span aria-hidden="true">↑</span> Plan
            </button>
          </span>
        </div>
      </form>
      <p className={dashStyles.sendNote}>{state.ai.routingMode === 'auto' ? 'AUTO uses RouterV2. Choosing a discovered model explicitly enters MANUAL.' : 'MANUAL uses the exact provider/model. No automatic fallback.'}</p>
    </div>
  );

  // Auto-grow the composer textarea so the full intent stays visible.
  useEffect(() => {
    const target = input.current;
    if (!target) return;
    target.style.height = 'auto';
    target.style.height = `${Math.max(target.scrollHeight, 72)}px`;
  }, [draft, planning, view]);

  function reviewFromPreview() {
    setStage('REVIEWING');
    setView('build');
    requestAnimationFrame(() => planPanel.current?.focus());
  }

  async function compile(event: FormEvent<HTMLFormElement>, revision?: { text: string; previousPlan: EngineeringPlan }) {
    event.preventDefault();
    const requirement = revision?.text.trim() ?? draft.trim();
    if (!requirement || planning || currentScope.current !== scope) return;
    const request = requests.start(scope);
    if (!request) return;
    const isCurrent = () => requests.isCurrent(request, currentScope.current);
    const context = { project: state.project?.name ?? null, worktree: state.project?.root ?? null, branch: state.git?.branch ?? null, projectRef: state.projectRef, projectId: state.project?.id ?? null, headSha: state.git?.headSha ?? null };
    const update = (patch: Partial<EngineeringSession>) => { if (isCurrent()) dispatch({ type: 'engineering/update', requestId: request.id, patch }); };
    const record = (message: string) => { if (isCurrent()) dispatch({ type: 'activity/record', message }); };
    const buildMode = state.ai.buildMode;
    dispatch({ type: 'engineering/begin', requestId: request.id, context, requested: { mode: state.ai.routingMode, profile: state.ai.generationProfile, providerId: state.ai.routingMode === 'manual' ? state.ai.providerId : null, modelId: state.ai.routingMode === 'manual' ? state.ai.modelId : null, buildMode } });
    // The deterministic compiler reads the KNOuX registries. Its code is
    // fetched when a request is actually made, so opening the landing never
    // downloads the catalogue the compiler reads.
    const { compileBuildIntent } = await import('@/lib/build/intent');
    const intent = compileBuildIntent(requirement);
    dispatch({ type: 'intent/compiled', intent });
    try {
      if (buildMode === 'PRO' && !revision) {
        await generateProProposal({ request, requirement, intent, context, mode: state.ai.routingMode, profile: state.ai.generationProfile, manualSelection: { providerId: state.ai.providerId, modelId: state.ai.modelId }, models: intelligence.models, isCurrent, update, record });
      } else {
        const messages = [{ role: 'user', content: planPrompt(intent, context, revision?.previousPlan) }];
        await generateEngineeringProposal({ request, requirement, mode: state.ai.routingMode, profile: state.ai.generationProfile, manualSelection: { providerId: state.ai.providerId, modelId: state.ai.modelId }, models: intelligence.models, messages, isCurrent, update, record });
      }
    } finally {
      if (isCurrent()) intelligence.refresh();
      requests.finish(request);
    }
  }

  const hubProjects = [
    ...(state.project && (!state.projectRef || !state.recentProjects.some((project) => project.path === state.projectRef))
      ? [{ name: state.project.name, path: state.projectRef ?? '', current: true }]
      : []),
    ...state.recentProjects.map((project) => ({ ...project, current: project.path === state.projectRef })),
  ];
function openHubProject(path: string | null) {
    if (path) {
      const project = state.recentProjects.find((item) => item.path === path);
      if (!project) return;
      dispatch({ type: 'project/activate', name: project.name, path: project.path });
      dispatch({ type: 'activity/record', message: `Project opened in Build Studio: ${project.name}` });
    }
    setView('preview');
  }

  return <>
    <section id="build-workspace" tabIndex={-1} className={`dev-observatory dev-observatory--${view} ${previewStyles.observatory}`} aria-label={translate('Build workspace', 'مساحة عمل البناء')} data-stage={stage}>
      {/* VISUAL_R3: the shell owns the single 56px header and the single tab
          source. The old bo-head fact strip, context rail and dev-universe
          setup column are not rendered here; their controls live in the
          Studio's dedicated panels and the header's Details popover. */}
      {view === 'build' ? <div className={dashStyles.stage}>
        <BuildDashboard
          templates={templates}
          journey={dashboardJourney}
          platforms={dashboardPlatforms}
          platformsNote={state.integrations?.toolsBlocker ?? ''}
          targets={dashboardTargets}
          activity={state.activity}
          facts={dashboardFacts}
          intents={assistantIntents}
          projects={hubProjects}
          assistant={assistantComposer}
          onOpenLauncher={() => setLauncherOpen(true)}
          onOpenProject={openHubProject}
          onQuickIntent={(text) => { setDraftOverride(text); input.current?.focus(); }}
          disabled={planning}
        />
      </div> : view === 'preview' ? (
        <BuildStudio
          draft={draft}
          onDraft={setDraftOverride}
          onSubmit={(event) => void compile(event)}
          onCancel={cancelPlanning}
          planning={planning}
          plan={plan}
          streamText={streamText}
          characters={characters}
          templates={templates.map((item) => ({ name: item.name, slug: item.slug }))}
        />
      ) : view === 'code' ? <div className={previewStyles.workspace}><header className={previewStyles.workspaceHeading}><div><span>BUILD / CHECKOUT</span><h1>Code Constellation</h1><p>Inspect the real source and file metadata for this checkout.</p></div></header><Code /></div>
        : <div className="dev-stage-surface"><h1 className="dev-surface-title">Product constellation</h1><Registry /></div>}
      {planError && view === 'build' ? <p className="dev-plan-error" role="alert">{planError} <Link href="/build/providers">Inspect providers ↗</Link></p> : null}
      {view === 'build' && !plan && draftPlan && Object.keys(draftPlan).length ? <PlanSystemMap plan={draftPlan} draft /> : null}
      {/* VISUAL_R3: a completed proposal is a compact honest banner, not a
          second page appended under the Hub. The real execution surface lives
          in the Studio's Artifacts tab so its receipts drive the Neon Tube
          Rail, the preview scanline and the ZIP export. */}
      {plan && view === 'build' ? <div className="r3-plan-banner" role="status" data-region="plan-ready"><strong>{translate('Proposal ready', 'المقترح جاهز')}</strong><span>{translate('Open PREVIEW → Artifacts to review and execute the real generated project.', 'افتح معاينة → المقتطفات لمراجعة وتنفيذ المشروع المولَّد الحقيقي.')}</span><button type="button" onClick={() => setView('preview')}>{translate('Open Studio', 'افتح الاستوديو')}</button></div> : null}
      {state.access === 'refused' ? <div className="dev-access-note"><span>Project, provider and environment details require an account.</span><Link href="/login?next=%2Fbuild">SIGN IN TO INSPECT ↗</Link></div> : state.error ? <p className="dev-access-note" role="status">{state.error}</p> : null}
    </section>
  </>;
}
