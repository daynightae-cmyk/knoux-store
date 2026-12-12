import type {
  ModelOffer,
  ModelSummary,
  Numeric,
  PassportSummary,
  RunSummary,
  TaskSummary,
  VerifyReport,
  VerifyCheck,
} from './types';

/**
 * Presentation math for the Proof Lab surface.
 *
 * Everything here is derived from engine records. If a value was not measured,
 * it stays `null` and the interface prints an em dash; nothing is promoted to
 * zero, estimated from a neighbouring field, or inferred from a state name.
 */

export type StageState = 'complete' | 'active' | 'pending' | 'failed';

export type WorkbenchStage = {
  key: string;
  label: string;
  state: StageState;
};

export type ProofLabStats = {
  benchmarks: number;
  evaluated: number;
  verified: number;
  passports: number;
  passed: number;
  failed: number;
  totalCostUsd: number;
};

export type ModelPerformance = {
  modelId: string;
  name: string;
  total: number;
  evaluated: number;
  passed: number;
  failed: number;
  passRate: number | null;
};

export type EvidenceSummary = {
  checked: number;
  valid: number;
  latestSignedAt: string | null;
  latestKeyId: string | null;
  latestChainSeq: number | null;
  latestRunId: string | null;
  checks: VerifyCheck[];
};

export type RunActivity = {
  run: RunSummary;
  taskTitle: string;
  modelName: string;
};

export type DashboardData = {
  available: boolean;
  error: string | null;
  engineVersion: string | null;
  stats: ProofLabStats | null;
  stages: WorkbenchStage[];
  latestRun: RunSummary | null;
  latestTask: TaskSummary | null;
  latestModelName: string | null;
  latestVerify: VerifyReport | null;
  latestPassport: PassportSummary | null;
  evidence: EvidenceSummary | null;
  modelRows: ModelPerformance[];
  recent: RunActivity[];
  passports: PassportSummary[];
  chainHeadSeq: number | null;
};

export const STAGE_LABELS = [
  'Select Model',
  'Choose Task',
  'Validate',
  'Configure',
  'Run Evaluation',
  'Measure',
  'Verify',
  'Publish',
] as const;

const FAILED_TERMINAL = new Set([
  'FAILED',
  'REJECTED',
  'CANCELLED',
  'TIMED_OUT',
  'ABORTED_BUDGET',
  'ABORTED_INFRA',
]);

export function isActiveRun(state: string): boolean {
  return ['QUEUED', 'VALIDATING', 'SCHEDULED', 'RUNNING', 'VERIFYING'].includes(state);
}

export function isFailedRun(state: string): boolean {
  return FAILED_TERMINAL.has(state);
}

export function isTerminalRun(state: string): boolean {
  return state === 'COMPLETED' || FAILED_TERMINAL.has(state);
}

export function buildStages(
  run: RunSummary | null,
  verify: VerifyReport | null,
  passport: PassportSummary | null,
): WorkbenchStage[] {
  const blank = (): WorkbenchStage[] =>
    STAGE_LABELS.map((label, index) => ({
      key: `stage-${index + 1}`,
      label,
      state: index === 0 ? 'active' : 'pending',
    }));

  if (!run) return blank();

  const states: StageState[] = ['complete', 'complete', 'complete', 'complete', 'complete', 'pending', 'pending', 'pending'];
  const state = run.state;

  if (state === 'QUEUED' || state === 'VALIDATING') {
    states[2] = 'active';
    for (let index = 3; index < states.length; index += 1) states[index] = 'pending';
  } else if (state === 'SCHEDULED') {
    states[3] = 'active';
    for (let index = 4; index < states.length; index += 1) states[index] = 'pending';
  } else if (state === 'RUNNING') {
    states[4] = 'active';
    for (let index = 5; index < states.length; index += 1) states[index] = 'pending';
  } else if (state === 'VERIFYING') {
    states[5] = 'complete';
    states[6] = 'active';
    states[7] = 'pending';
  } else if (state === 'COMPLETED') {
    states[5] = 'complete';
    if (verify?.valid) {
      states[6] = 'complete';
      states[7] = passport ? 'complete' : 'active';
    } else if (verify) {
      states[6] = 'failed';
      states[7] = 'pending';
    } else {
      states[6] = 'active';
      states[7] = 'pending';
    }
  } else if (isFailedRun(state)) {
    if (!run.started_at) {
      states[2] = 'failed';
      for (let index = 3; index < states.length; index += 1) states[index] = 'pending';
    } else {
      states[4] = 'failed';
      for (let index = 5; index < states.length; index += 1) states[index] = 'pending';
    }
  }

  return STAGE_LABELS.map((label, index) => ({
    key: `stage-${index + 1}`,
    label,
    state: states[index],
  }));
}

export function buildStats(
  runs: RunSummary[],
  verifyReports: VerifyReport[],
  passports: PassportSummary[],
  totalCostUsd: number,
  totalBenchmarks: number,
): ProofLabStats {
  const evaluatedRuns = runs.filter((run) => run.verdict === 'PASS' || run.verdict === 'FAIL');
  const passed = evaluatedRuns.filter((run) => run.verdict === 'PASS').length;
  const failed = evaluatedRuns.filter((run) => run.verdict === 'FAIL').length;
  const verified = verifyReports.filter((report) => report.valid).length;
  return {
    benchmarks: totalBenchmarks,
    evaluated: evaluatedRuns.length,
    verified,
    passports: passports.length,
    passed,
    failed,
    totalCostUsd,
  };
}

export function buildModelPerformance(
  runs: RunSummary[],
  models: ModelSummary[],
): ModelPerformance[] {
  const names = new Map(models.map((model) => [model.model_id, model.display_name]));
  const grouped = new Map<string, ModelPerformance>();

  for (const run of runs) {
    const row = grouped.get(run.model_id) ?? {
      modelId: run.model_id,
      name: names.get(run.model_id) ?? run.model_id,
      total: 0,
      evaluated: 0,
      passed: 0,
      failed: 0,
      passRate: null,
    };
    row.total += 1;
    if (run.verdict === 'PASS' || run.verdict === 'FAIL') {
      row.evaluated += 1;
      if (run.verdict === 'PASS') row.passed += 1;
      else row.failed += 1;
    }
    grouped.set(run.model_id, row);
  }

  return [...grouped.values()]
    .map((row) => ({
      ...row,
      passRate: row.evaluated > 0 ? Math.round((row.passed / row.evaluated) * 100) : null,
    }))
    .sort((a, b) => b.total - a.total || a.modelId.localeCompare(b.modelId));
}

export function buildEvidenceSummary(
  runs: RunSummary[],
  verifyReports: VerifyReport[],
  headSeq: number | null,
): EvidenceSummary {
  const validReports = verifyReports.filter((report) => report.valid);
  const runById = new Map(runs.map((run) => [run.run_id, run]));
  const signedAt = (report: VerifyReport): string => {
    const payload = report.payload;
    const value = payload && typeof payload.signed_at === 'string' ? payload.signed_at : null;
    return value ?? runById.get(report.run_id)?.signed_at ?? '';
  };
  const newest = [...validReports].sort((a, b) => signedAt(b).localeCompare(signedAt(a)))[0] ?? null;
  const reference = newest ?? verifyReports[0] ?? null;

  return {
    checked: verifyReports.length,
    valid: validReports.length,
    latestSignedAt: newest ? signedAt(newest) || null : null,
    latestKeyId: newest?.signature.key_id || reference?.signature.key_id || null,
    latestChainSeq:
      typeof newest?.chain.chain_seq === 'number' ? newest.chain.chain_seq : headSeq,
    latestRunId: newest?.run_id ?? reference?.run_id ?? null,
    checks: reference?.checks ?? [],
  };
}

export function resolveLatestRun(runs: RunSummary[]): RunSummary | null {
  // `getEngineRuns` is newest-first. The newest record is the honest subject of
  // the workbench even when it failed: skipping ahead to an older completed run
  // would make a broken latest evaluation look like the current state.
  return runs[0] ?? null;
}

export function resolveLatestPassport(
  passports: PassportSummary[],
  run: RunSummary | null,
): PassportSummary | null {
  if (run) {
    const match = passports.find((passport) => passport.run_ids?.includes(run.run_id));
    if (match) return match;
  }
  return passports[0] ?? null;
}

export function taskTitle(taskId: string, tasks: TaskSummary[]): string {
  return tasks.find((task) => task.task_id === taskId)?.title ?? taskId;
}

/**
 * The provider offer a run should be routed through.
 *
 * The engine re-validates this, but resolving it in one place keeps the
 * "new benchmark" preview and the submitted run from disagreeing about which
 * offer the operator was shown.
 */
export function selectModelOffer(
  model: ModelSummary,
  preferredProvider: string,
): ModelOffer | null {
  return (
    model.offers.find(
      (offer) => preferredProvider !== '' && offer.provider_slug === preferredProvider && offer.is_available !== false,
    ) ??
    model.offers.find((offer) => offer.is_available !== false) ??
    model.offers[0] ??
    null
  );
}

export function modelName(modelId: string, models: ModelSummary[]): string {
  return models.find((model) => model.model_id === modelId)?.display_name ?? modelId;
}

export function activityFor(run: RunSummary, tasks: TaskSummary[], models: ModelSummary[]): RunActivity {
  return {
    run,
    taskTitle: taskTitle(run.task_id, tasks),
    modelName: modelName(run.model_id, models),
  };
}

/* ------------------------------------------------------------------------- *
 * Formatting. No locale-dependent relative times: the page is rendered on the
 * server and must print the same string on every request.
 * ------------------------------------------------------------------------- */

const DATE_TIME = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

const DATE_ONLY = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${DATE_TIME.format(date)} UTC`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return DATE_ONLY.format(date);
}

export function numeric(value: Numeric | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatUsd(value: Numeric | undefined, maximumFractionDigits = 2): string {
  const parsed = numeric(value);
  if (parsed === null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits,
  }).format(parsed);
}

export function formatBytes(value: Numeric | undefined): string {
  const parsed = numeric(value);
  if (parsed === null) return '—';
  if (parsed < 1024) return `${parsed} B`;
  if (parsed < 1024 * 1024) return `${(parsed / 1024).toFixed(1)} KB`;
  return `${(parsed / (1024 * 1024)).toFixed(2)} MB`;
}

export function shortHash(value: string | null | undefined, length = 10): string {
  if (!value) return '—';
  return value.length > length + 1 ? `${value.slice(0, length)}…` : value;
}

export function stateLabel(state: string): string {
  const labels: Record<string, string> = {
    QUEUED: 'Queued',
    VALIDATING: 'Validating',
    SCHEDULED: 'Scheduled',
    RUNNING: 'Running',
    VERIFYING: 'Verifying',
    COMPLETED: 'Completed',
    FAILED: 'Failed',
    REJECTED: 'Rejected',
    CANCELLED: 'Cancelled',
    TIMED_OUT: 'Timed out',
    ABORTED_BUDGET: 'Budget aborted',
    ABORTED_INFRA: 'Infrastructure aborted',
  };
  return labels[state] ?? state;
}

export function stateTone(state: string, verdict?: string | null): 'good' | 'bad' | 'active' | 'idle' {
  if (state === 'COMPLETED') {
    if (verdict === 'FAIL') return 'bad';
    return 'good';
  }
  if (FAILED_TERMINAL.has(state)) return 'bad';
  if (isActiveRun(state)) return 'active';
  return 'idle';
}

export function verdictLabel(run: RunSummary): string {
  if (run.verdict) return run.verdict;
  if (run.state === 'COMPLETED') return 'No verdict';
  if (isFailedRun(run.state)) return run.failure_class || 'Not evaluated';
  return stateLabel(run.state);
}
