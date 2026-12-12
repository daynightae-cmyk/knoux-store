import 'server-only';

import {
  ProofLabEngineError,
  getEngineDashboard,
  getEngineMeta,
  getEngineModels,
  getEnginePassports,
  getEngineRuns,
  getEngineTasks,
  verifyEngineRun,
} from './engine';
import {
  activityFor,
  buildEvidenceSummary,
  buildModelPerformance,
  buildStages,
  buildStats,
  numeric,
  resolveLatestPassport,
  resolveLatestRun,
  type DashboardData,
} from './model';
import type { EngineMeta, ModelSummary, PassportSummary, RunSummary, TaskSummary, VerifyReport } from './types';

function offlineMessage(error: unknown): string {
  if (error instanceof ProofLabEngineError) {
    if (error.code === 'NOT_CONFIGURED') {
      return 'The Proof Lab engine connection is not configured on this deployment. No evaluation state is available.';
    }
    if (error.code === 'UNREACHABLE') {
      return 'The Proof Lab engine is not responding. No benchmark state is being displayed until it does.';
    }
    return error.message;
  }
  return 'The Proof Lab engine could not be read. No benchmark state is being displayed.';
}

function chainHeadFrom(meta: EngineMeta | null, runs: RunSummary[]): number | null {
  const head = meta?.head?.[0]?.head_seq;
  if (head !== undefined && head !== null) {
    const parsed = Number(head);
    if (Number.isFinite(parsed)) return parsed;
  }
  const sequences = runs
    .map((run) => numeric(run.chain_seq))
    .filter((value): value is number => value !== null);
  return sequences.length ? Math.max(...sequences) : null;
}

/**
 * Reads one coherent dashboard snapshot.
 *
 * Required sources are the run ledger, the aggregate dashboard and the
 * published-passport list. If any of those is unavailable the whole surface is
 * declared offline; a partial result could turn a refused request into a
 * confident zero. Task titles and model names are decoration and may degrade
 * to identifiers.
 */
export async function loadDashboardData(): Promise<DashboardData> {
  const [dashboardResult, runsResult, passportsResult, metaResult, tasksResult, modelsResult] =
    await Promise.allSettled([
      getEngineDashboard(),
      getEngineRuns(100),
      getEnginePassports(),
      getEngineMeta(),
      getEngineTasks(),
      getEngineModels(),
    ]);

  const failure = [dashboardResult, runsResult, passportsResult].find(
    (result): result is PromiseRejectedResult => result.status === 'rejected',
  );
  if (failure) {
    return {
      available: false,
      error: offlineMessage(failure.reason),
      engineVersion: null,
      stats: null,
      stages: [],
      latestRun: null,
      latestTask: null,
      latestModelName: null,
      latestVerify: null,
      latestPassport: null,
      evidence: null,
      modelRows: [],
      recent: [],
      passports: [],
      chainHeadSeq: null,
    };
  }

  const dashboard = (dashboardResult as PromiseFulfilledResult<Awaited<ReturnType<typeof getEngineDashboard>>>).value;
  const runs = (runsResult as PromiseFulfilledResult<RunSummary[]>).value;
  const passports = (passportsResult as PromiseFulfilledResult<PassportSummary[]>).value;
  const meta = metaResult.status === 'fulfilled' ? metaResult.value : null;
  const tasks: TaskSummary[] = tasksResult.status === 'fulfilled' ? tasksResult.value : [];
  const models: ModelSummary[] = modelsResult.status === 'fulfilled' ? modelsResult.value : [];

  const evaluated = runs.filter((run) => run.verdict === 'PASS' || run.verdict === 'FAIL');
  const verifyResults = await Promise.allSettled(
    evaluated.map((run) => verifyEngineRun(run.run_id)),
  );
  const reports: VerifyReport[] = verifyResults
    .filter((result): result is PromiseFulfilledResult<VerifyReport> => result.status === 'fulfilled')
    .map((result) => result.value);
  const reportByRun = new Map(reports.map((report) => [report.run_id, report]));

  const latestRun = resolveLatestRun(runs);
  const latestVerify = latestRun ? reportByRun.get(latestRun.run_id) ?? null : null;
  const latestTask = latestRun ? tasks.find((task) => task.task_id === latestRun.task_id) ?? null : null;
  const latestModelName = latestRun
    ? models.find((model) => model.model_id === latestRun.model_id)?.display_name ?? latestRun.model_id
    : null;
  const latestPassport = resolveLatestPassport(passports, latestRun);
  const chainHeadSeq = chainHeadFrom(meta, runs);
  const totalCost = numeric(dashboard.counts.total_cost_usd) ?? 0;

  return {
    available: true,
    error: null,
    engineVersion: meta?.version ?? null,
    stats: buildStats(runs, reports, passports, totalCost, dashboard.counts.total),
    stages: buildStages(latestRun, latestVerify, latestPassport),
    latestRun,
    latestTask,
    latestModelName,
    latestVerify,
    latestPassport,
    evidence: buildEvidenceSummary(runs, reports, chainHeadSeq),
    modelRows: buildModelPerformance(runs, models),
    recent: runs.slice(0, 4).map((run) => activityFor(run, tasks, models)),
    passports,
    chainHeadSeq,
  };
}
