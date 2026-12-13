import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ProofLabEngineError,
  getEngineModels,
  getEngineRuns,
  getEngineTasks,
} from '@/lib/proof-lab/engine';
import {
  formatDateTime,
  isActiveRun,
  isFailedRun,
  shortHash,
  stateLabel,
  stateTone,
  verdictLabel,
} from '@/lib/proof-lab/model';
import type { ModelSummary, RunSummary, TaskSummary } from '@/lib/proof-lab/types';
import { pageMetadata } from '@/lib/metadata';
import { requireProofLabUser } from '@/lib/proof-lab/session';
import styles from '@/components/proof-lab/admin/proof-lab-admin.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...pageMetadata(
    'Benchmark Runs',
    'The KNOUX Proof Lab run ledger: every benchmark, its state, verdict and signed record.',
    '/build/proof-lab/runs',
  ),
  robots: { index: false, follow: false },
};

export default async function RunsPage() {
  await requireProofLabUser('/build/proof-lab/runs');

  let runs: RunSummary[] = [];
  let tasks: TaskSummary[] = [];
  let models: ModelSummary[] = [];
  let loadError: string | null = null;

  try {
    [runs, tasks, models] = await Promise.all([getEngineRuns(100), getEngineTasks(), getEngineModels()]);
  } catch (error) {
    loadError =
      error instanceof ProofLabEngineError ? error.message : 'The run ledger could not be read from the engine.';
  }

  const taskTitles = new Map(tasks.map((task) => [task.task_id, task.title]));
  const modelNames = new Map(models.map((model) => [model.model_id, model.display_name]));
  const evaluated = runs.filter((run) => run.verdict === 'PASS' || run.verdict === 'FAIL').length;
  const signed = runs.filter((run) => run.chain_seq !== null && run.chain_seq !== undefined).length;
  const active = runs.filter((run) => isActiveRun(run.state)).length;
  const failed = runs.filter((run) => isFailedRun(run.state)).length;

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <div className={styles.headText}>
          <p className={styles.crumb}>
            <Link href="/build/proof-lab">Proof Lab</Link>
            <span>/</span>
            Runs
          </p>
          <h1>Benchmark Runs</h1>
          <p>
            Every record the engine holds, newest first. A run appears here only after the engine accepted it; the
            verdict column is blank until a signed result exists.
          </p>
        </div>
        <div className={styles.headActions}>
          <Link className={styles.backLink} href="/build/proof-lab">
            ← Dashboard
          </Link>
          <Link className={styles.primaryButton} href="/build/proof-lab/new">
            New Benchmark
          </Link>
        </div>
      </header>

      {loadError ? (
        <section className={styles.errorPanel} role="alert">
          <h2>The run ledger is unavailable</h2>
          <p>{loadError}</p>
          <Link className={styles.backLink} href="/build/proof-lab/runs">
            Try again
          </Link>
        </section>
      ) : (
        <section className={`${styles.panel}`} aria-labelledby="ledger-title">
          <div className={styles.ledgerHead}>
            <div>
              <h2 id="ledger-title">Run ledger</h2>
              <p>The independent engine is the source of truth for every record below.</p>
            </div>
          </div>

          {runs.length === 0 ? (
            <div className={styles.ledgerBody}>
              <div className={styles.empty}>
                <strong>No benchmark runs recorded yet</strong>
                The engine ledger is empty. Create a benchmark to open the first run.
              </div>
            </div>
          ) : (
            <div className={styles.ledgerBody}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Run</th>
                      <th>State</th>
                      <th>Task</th>
                      <th>Model</th>
                      <th>Verdict</th>
                      <th>Evidence</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {runs.map((run) => {
                      const tone = stateTone(run.state, run.verdict);
                      return (
                        <tr key={run.run_id}>
                          <td>
                            <Link className={styles.mono} href={`/build/proof-lab/runs/${run.run_id}`}>
                              {shortHash(run.run_id, 8)}
                            </Link>
                          </td>
                          <td>
                            <span className={styles.stateChip} data-tone={tone}>
                              {stateLabel(run.state)}
                            </span>
                          </td>
                          <td>
                            <Link href={`/build/proof-lab/runs/${run.run_id}`}>
                              <span className={styles.primaryCell}>{run.task_id}</span>
                              {taskTitles.get(run.task_id) ? (
                                <span className={styles.cellSub}>{taskTitles.get(run.task_id)}</span>
                              ) : null}
                            </Link>
                          </td>
                          <td>{modelNames.get(run.model_id) ?? run.model_id}</td>
                          <td>{verdictLabel(run)}</td>
                          <td>{run.evidence_count ?? '—'}</td>
                          <td>{formatDateTime(run.created_at)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className={styles.ledgerFoot}>
            <span>{runs.length} records</span>
            <span>{evaluated} evaluated</span>
            <span>{signed} signed</span>
            <span>{active} active</span>
            <span>{failed} failed</span>
          </div>
        </section>
      )}
    </div>
  );
}
