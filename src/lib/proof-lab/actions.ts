'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  PROOF_LAB_CONNECTION_ID,
  PROOF_LAB_DEFAULT_PROVIDER,
  ProofLabEngineError,
  createEngineRun,
  executeEngineRun,
  getEngineModels,
  getEngineTask,
  getEngineTasks,
} from './engine';
import { requireProofLabUser } from './session';
import { selectModelOffer } from './model';
import type { BenchmarkFormState, RunActionState } from './state';

const TASK_PATTERN = /^PL-[0-9]{3}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

function refusal(error: unknown): BenchmarkFormState {
  const message =
    error instanceof ProofLabEngineError
      ? error.message
      : 'The benchmark could not be created. Nothing was submitted to the engine.';
  return { status: 'error', message };
}

function runRefusal(error: unknown): RunActionState {
  const message =
    error instanceof ProofLabEngineError
      ? error.message
      : 'The engine could not accept this execution request.';
  return { status: 'error', message };
}

/**
 * Creates a real run on the independent engine.
 *
 * The browser sends identifiers and a budget. The server resolves the model's
 * real provider offer, the task's current version and the configured provider
 * connection, so a forged provider or version cannot be used to route a run
 * somewhere the catalog does not name. The engine still validates every field
 * again; this is a second, not a substitute.
 */
export async function createBenchmarkAction(
  _previous: BenchmarkFormState,
  formData: FormData,
): Promise<BenchmarkFormState> {
  await requireProofLabUser('/build/proof-lab/new');

  const modelId = text(formData, 'model_id');
  const taskId = text(formData, 'task_id');
  const rawBudget = text(formData, 'budget_cap_usd');
  const idempotencyKey = text(formData, 'idempotency_key').slice(0, 200);

  if (!modelId) return { status: 'error', message: 'Choose a model before creating the benchmark.' };
  if (!TASK_PATTERN.test(taskId)) return { status: 'error', message: 'Choose a valid task.' };

  const budget = Number(rawBudget);
  if (!Number.isFinite(budget) || budget <= 0) {
    return { status: 'error', message: 'Enter a budget cap greater than zero.' };
  }
  if (budget > 100) {
    return { status: 'error', message: 'A budget cap above $100 requires owner approval outside this interface.' };
  }

  if (!PROOF_LAB_CONNECTION_ID) {
    return {
      status: 'error',
      message: 'No provider connection is configured for this deployment. Nothing was submitted.',
    };
  }

  let createdRunId: string;
  try {
    const [models, tasks] = await Promise.all([getEngineModels(), getEngineTasks()]);
    const model = models.find((entry) => entry.model_id === modelId);
    if (!model) {
      return { status: 'error', message: 'That model is not present in the engine catalog.' };
    }

    const task = tasks.find((entry) => entry.task_id === taskId);
    if (!task) {
      return { status: 'error', message: 'That task is not present in the engine catalog.' };
    }
    if (task.readiness !== 'READY') {
      return {
        status: 'error',
        message: `${task.task_id} is not READY (${task.readiness ?? 'readiness not reported'}). No run was created.`,
      };
    }

    const preferred = PROOF_LAB_DEFAULT_PROVIDER;
    const offer = selectModelOffer(model, preferred);
    if (!offer) {
      return { status: 'error', message: 'That model has no provider offer in the engine catalog.' };
    }
    if (PROOF_LAB_DEFAULT_PROVIDER && offer.provider_slug !== PROOF_LAB_DEFAULT_PROVIDER) {
      return {
        status: 'error',
        message: `The configured connection is for ${PROOF_LAB_DEFAULT_PROVIDER}, but this model is offered by ${offer.provider_slug}.`,
      };
    }

    const detail = await getEngineTask(taskId);
    const version = detail.versions.find((entry) => entry.is_active) ?? detail.versions[0];
    if (!version) {
      return { status: 'error', message: 'That task has no version the engine can execute.' };
    }

    const created = await createEngineRun({
      task_id: taskId,
      task_version: version.version,
      model_id: modelId,
      provider_slug: offer.provider_slug,
      connection_id: PROOF_LAB_CONNECTION_ID,
      budget_cap_usd: budget,
      ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
    });
    createdRunId = created.run_id;
  } catch (error) {
    return refusal(error);
  }

  revalidatePath('/build/proof-lab');
  revalidatePath('/build/proof-lab/runs');
  redirect(`/build/proof-lab/runs/${createdRunId}`);
}

/**
 * Retries a QUEUED run. The engine only accepts this transition for a queued
 * run and reports every refusal; the UI never announces execution it did not
 * receive.
 */
export async function executeRunAction(
  _previous: RunActionState,
  formData: FormData,
): Promise<RunActionState> {
  const runId = text(formData, 'run_id');
  if (!UUID_PATTERN.test(runId)) {
    return { status: 'error', message: 'That run identifier is not valid.' };
  }
  await requireProofLabUser(`/build/proof-lab/runs/${runId}`);

  try {
    await executeEngineRun(runId);
  } catch (error) {
    return runRefusal(error);
  }

  revalidatePath(`/build/proof-lab/runs/${runId}`);
  return {
    status: 'success',
    message: 'Execution was accepted by the engine. This record refreshes as the run moves.',
  };
}
