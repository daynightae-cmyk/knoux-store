'use client';

/**
 * Preview Binding Contract (VISUAL_R3 §2.2).
 *
 * ONE source of truth. Everything below is derived from `useBuildWorkspace()`
 * and its real stream/state; no status is written by hand and no timer,
 * interval or simulated progress exists here.
 *
 * Event provenance (honest map of what this checkout actually publishes):
 *   plan.created     state.engineering.plan          — parseEngineeringPlan result
 *   file.planned     plan.generatedProject.files     — reviewed proposal files
 *   file.written     execution.source.files         — GeneratedFileReceipt {path,bytes,sha256}
 *   build.finished   execution.compiled.build       — BuildReceipt {status,durationMs}
 *   runtime.url      execution.preview.url|runtime.url
 *   error            engineering.error|execution.error|state.error
 *   build.started    NOT AVAILABLE  -> indeterminate, reported in the UI/report
 *   test.*           NOT AVAILABLE  -> indeterminate, reported in the UI/report
 *   plan.stream      state.activity + engineering.characters/streamText (consumePlanStream)
 */
import { useEffect, useMemo, useRef } from 'react';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import type { GeneratedFileReceipt } from '@/lib/build/generated-project-contract';

export type BindingPhase = 'idle' | 'planning' | 'writing' | 'building' | 'ready' | 'error';

export type BindingEventType =
  | 'plan.created'
  | 'file.planned'
  | 'file.written'
  | 'build.finished'
  | 'runtime.url'
  | 'preview.ready'
  | 'preview.error'
  | 'error';

export type BindingEvent = {
  id: string;
  type: BindingEventType;
  at: string | null;
  path?: string;
  bytes?: number;
  sha?: string;
  source: string;
};

export type WrittenFile = GeneratedFileReceipt & { status: 'written' };

export type PreviewBinding = {
  phase: BindingPhase;
  stage: string;
  runtimeUrl: string | null;
  /** The actual candidate and its iframe-document readiness, never inferred from
      generation completion or from the mere presence of a runtime URL. */
  previewTarget: string | null;
  previewReady: boolean;
  events: readonly BindingEvent[];
  writtenFiles: readonly WrittenFile[];
  plannedFiles: readonly { path: string }[];
  filesWritten: number;
  filesPlanned: number | null;
  progressKnown: boolean;
  /** Increments ONLY when a real file.written event arrives. Drives the scanline. */
  scanlineKey: number;
  error: string | null;
  /** Events this checkout does not publish; rendered as indeterminate. */
  unavailable: readonly string[];
};

const PLANNING_STAGES = new Set(['RESOLVING', 'ROUTING', 'GENERATING']);

export function usePreviewBinding(): PreviewBinding {
  const { state, dispatch } = useBuildWorkspace();
  const engineering = state.engineering;
  const execution = engineering.execution ?? null;
  const plan = engineering.plan;
  const previewError = state.preview.readiness === 'error' ? 'The preview iframe reported a document loading error.' : null;
  const error = engineering.error ?? execution?.error ?? state.error ?? previewError;

  const planned = useMemo(() => plan?.generatedProject?.files.map((f) => ({ path: f.path })) ?? [], [plan]);
  const written = useMemo<WrittenFile[]>(() => (execution?.source.files ?? []).map((f) => ({ ...f, status: 'written' })), [execution]);
  const runtimeUrl = execution?.preview?.url ?? state.runtime.url;
  /* PreviewSurface requests `${runtimeUrl}${selectedRoute}` (default '/'), so
     the readiness comparison has to name the same document. Comparing only
     the bare origin never matched — the Studio stayed "waiting" and every
     ready-gated control (INSPECT, the LumenRing ignition) stayed disabled
     even after the iframe reported a real same-origin load. */
  const previewRoute = state.workspace.selectedRoute ?? '/';
  const previewTarget = plan?.generatedProject ? 'generated-artifact' : runtimeUrl ? `${runtimeUrl}${previewRoute}` : null;
  const previewReady = state.preview.readiness === 'ready' && previewTarget !== null && state.preview.readyUrl === previewTarget;

  const events = useMemo<BindingEvent[]>(() => {
    const list: BindingEvent[] = [];
    const at = execution?.createdAt ?? null;
    if (plan) list.push({ id: 'plan.created', type: 'plan.created', at, source: 'engineering.plan / parseEngineeringPlan' });
    for (const file of planned) list.push({ id: `file.planned:${file.path}`, type: 'file.planned', at, path: file.path, source: 'plan.generatedProject.files' });
    for (const file of written) list.push({ id: `file.written:${file.path}`, type: 'file.written', at: execution?.updatedAt ?? null, path: file.path, bytes: file.bytes, sha: file.sha256, source: 'execution.source.files (GeneratedFileReceipt)' });
    if (execution?.compiled.build) list.push({ id: 'build.finished', type: 'build.finished', at: execution.updatedAt, source: 'execution.compiled.build (BuildReceipt)' });
    if (runtimeUrl) list.push({ id: 'runtime.url', type: 'runtime.url', at: execution?.updatedAt ?? null, source: execution?.preview?.url ? 'execution.preview.url' : 'runtime.url' });
    if (previewReady) list.push({ id: 'preview.ready', type: 'preview.ready', at: state.preview.readyAt, source: 'PreviewSurface iframe.onLoad / preview/readiness' });
    if (state.preview.readiness === 'error' && previewTarget) list.push({ id: 'preview.error', type: 'preview.error', at: execution?.updatedAt ?? null, source: 'PreviewSurface iframe.onError / preview/readiness' });
    if (error) list.push({ id: 'error', type: 'error', at: execution?.updatedAt ?? null, source: error === state.error ? 'state.error' : error === previewError ? 'preview.readiness' : 'engineering/execution.error' });
    return list;
  }, [plan, planned, written, execution, runtimeUrl, previewReady, previewTarget, error, state.error, state.preview.readyAt, state.preview.readiness, previewError]);

  const phase: BindingPhase = error ? 'error'
    : PLANNING_STAGES.has(engineering.stage) ? 'planning'
    : engineering.stage === 'EXECUTING' || (written.length > 0 && !execution?.compiled.build) ? 'writing'
    : previewReady ? 'ready'
    : previewTarget || plan || execution?.state === 'ready' ? 'building'
    : 'idle';

  /* A real file.written arrival is the only thing that refreshes the iframe
     and fires the one gold scanline. dispatch('preview/refresh') is the
     workspace's actual HMR/refresh mechanism — not a decorative animation. */
  const lastCount = useRef(written.length);
  useEffect(() => {
    if (written.length <= lastCount.current) { lastCount.current = written.length; return; }
    lastCount.current = written.length;
    dispatch({ type: 'preview/refresh' });
  }, [written.length, dispatch]);

  return {
    phase,
    stage: engineering.stage,
    runtimeUrl,
    previewTarget,
    previewReady,
    events,
    writtenFiles: written,
    plannedFiles: planned,
    filesWritten: written.length,
    filesPlanned: planned.length || null,
    progressKnown: planned.length > 0,
    scanlineKey: written.length,
    error,
    unavailable: ['build.started', 'test.started', 'test.finished'],
  };
}
