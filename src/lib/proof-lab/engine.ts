import 'server-only';

import type {
  CreatedRun,
  CreateRunInput,
  EngineDashboard,
  EngineMeta,
  ModelSummary,
  PassportSummary,
  RunDetail,
  RunSummary,
  TaskDetail,
  TaskSummary,
  VerifyReport,
} from './types';

/**
 * The only door between the KNOUß Store and the independent Proof Lab engine.
 *
 * This module is `server-only` on purpose. The engine key never reaches a
 * Client Component, an RSC payload, a URL or a browser cache: every read and
 * every write happens in this process. The engine itself is a separate service
 * with its own database and signing keys; Nothing here fabricates a run,
 * verification report, signature or passport when it is unavailable.
 */

const BASE = (process.env.KNOUX_PROOF_LAB_ENGINE_URL ?? '').replace(/\/+$/, '');
const KEY = process.env.KNOUX_PROOF_LAB_ENGINE_KEY ?? '';

export const PROOF_LAB_CONNECTION_ID = process.env.KNOUX_PROOF_LAB_CONNECTION_ID ?? '';
export const PROOF_LAB_DEFAULT_PROVIDER = process.env.KNOUX_PROOF_LAB_DEFAULT_PROVIDER ?? '';

export class ProofLabEngineError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status = 502, code = 'ENGINE_ERROR') {
    super(message);
    this.name = 'ProofLabEngineError';
    this.status = status;
    this.code = code;
  }
}

function requireConfig(): void {
  if (!BASE || !KEY) {
    throw new ProofLabEngineError(
      'The Proof Lab engine connection is not configured on this deployment.',
      503,
      'NOT_CONFIGURED',
    );
  }
}

function engineMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const nested = record.error;
    if (nested && typeof nested === 'object' && typeof (nested as Record<string, unknown>).message === 'string') {
      return (nested as { message: string }).message;
    }
    if (typeof record.message === 'string') return record.message;
    if (typeof record.error === 'string') return record.error;
  }
  return fallback;
}

async function engineFetch<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 12_000,
): Promise<T> {
  requireConfig();

  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'x-api-key': KEY,
        ...(init.headers ?? {}),
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'network error';
    throw new ProofLabEngineError(`The Proof Lab engine could not be reached (${detail}).`, 502, 'UNREACHABLE');
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new ProofLabEngineError(
      engineMessage(payload, `The Proof Lab engine refused the request (HTTP ${response.status}).`),
      response.status,
      'ENGINE_REFUSED',
    );
  }

  return payload as T;
}

export async function getEngineDashboard(): Promise<EngineDashboard> {
  return engineFetch<EngineDashboard>('/api/dashboard');
}

export async function getEngineMeta(): Promise<EngineMeta> {
  return engineFetch<EngineMeta>('/api/meta');
}

export async function getEngineTasks(): Promise<TaskSummary[]> {
  const payload = await engineFetch<{ data: TaskSummary[] }>('/api/tasks');
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function getEngineTask(taskId: string): Promise<TaskDetail> {
  return engineFetch<TaskDetail>(`/api/tasks/${encodeURIComponent(taskId)}`);
}

export async function getEngineModels(): Promise<ModelSummary[]> {
  const payload = await engineFetch<{ data: ModelSummary[] }>('/api/models');
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function getEnginePassports(): Promise<PassportSummary[]> {
  const payload = await engineFetch<{ data: PassportSummary[] }>('/api/passports');
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function getEngineRuns(limit = 50): Promise<RunSummary[]> {
  const payload = await engineFetch<{ data: RunSummary[] }>(`/api/runs?limit=${limit}`);
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function getEngineRun(runId: string): Promise<RunDetail> {
  return engineFetch<RunDetail>(`/api/runs/${encodeURIComponent(runId)}`, {}, 15_000);
}

export async function verifyEngineRun(runId: string): Promise<VerifyReport> {
  return engineFetch<VerifyReport>(`/api/verify/${encodeURIComponent(runId)}`, {}, 20_000);
}

export async function createEngineRun(input: CreateRunInput): Promise<CreatedRun> {
  const payload = await engineFetch<{ data: CreatedRun }>(
    '/api/runs',
    {
      method: 'POST',
      body: JSON.stringify({
        task_id: input.task_id,
        task_version: input.task_version,
        model_id: input.model_id,
        provider_slug: input.provider_slug,
        connection_id: input.connection_id,
        budget_cap_usd: input.budget_cap_usd,
        ...(input.idempotency_key ? { idempotency_key: input.idempotency_key } : {}),
      }),
    },
    20_000,
  );
  if (!payload.data?.run_id) {
    throw new ProofLabEngineError('The engine accepted the request but returned no run id.', 502, 'BAD_RESPONSE');
  }
  return payload.data;
}

export async function executeEngineRun(runId: string): Promise<void> {
  await engineFetch<unknown>(`/api/runs/${encodeURIComponent(runId)}/execute`, { method: 'POST' }, 15_000);
}
