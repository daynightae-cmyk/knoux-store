import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExecuteRunButton } from '@/components/proof-lab/admin/ExecuteRunButton';
import {
  ProofLabEngineError,
  getEngineModels,
  getEngineRun,
  getEngineTask,
  verifyEngineRun,
} from '@/lib/proof-lab/engine';
import {
  formatBytes,
  formatDateTime,
  formatUsd,
  isActiveRun,
  shortHash,
  stateLabel,
  stateTone,
} from '@/lib/proof-lab/model';
import type { RunDetail, TaskDetail, VerifyReport } from '@/lib/proof-lab/types';
import { CheckIcon, ClockIcon, EngineIcon, ShieldCheckIcon, VerifiedBadgeIcon, XMarkIcon } from '@/components/proof-lab/icons';
import { pageMetadata } from '@/lib/metadata';
import { requireProofLabUser } from '@/lib/proof-lab/session';
import styles from '@/components/proof-lab/admin/proof-lab-admin.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...pageMetadata(
    'Benchmark Run',
    'A single KNOUX Proof Lab benchmark run: execution steps, measurements, evidence and verification.',
    '/build/proof-lab/runs',
  ),
  robots: { index: false, follow: false },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function errorMessage(error: unknown): string {
  return error instanceof ProofLabEngineError
    ? error.message
    : 'The engine could not be read for this run.';
}

function Hash({ value }: { value: string | null | undefined }) {
  return <code className={styles.hashBlock}>{value || '—'}</code>;
}

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireProofLabUser(`/build/proof-lab/runs/${id}`);

  if (!UUID.test(id)) notFound();

  let run: RunDetail;
  try {
    run = await getEngineRun(id);
  } catch (error) {
    if (error instanceof ProofLabEngineError && error.status === 404) notFound();
    return (
      <div className={styles.page}>
        <header className={styles.pageHead}>
          <div className={styles.headText}>
            <p className={styles.crumb}>
              <Link href="/build/proof-lab">Proof Lab</Link>
              <span>/</span>
              <Link href="/build/proof-lab/runs">Runs</Link>
            </p>
            <h1>Run unavailable</h1>
          </div>
        </header>
        <section className={styles.errorPanel} role="alert">
          <h2>The engine did not return this run</h2>
          <p>{errorMessage(error)}</p>
          <Link className={styles.backLink} href="/build/proof-lab/runs">
            ← Back to the run ledger
          </Link>
        </section>
      </div>
    );
  }

  const [taskResult, modelsResult] = await Promise.allSettled([getEngineTask(run.task_id), getEngineModels()]);
  const task: TaskDetail | null = taskResult.status === 'fulfilled' ? taskResult.value : null;
  const models = modelsResult.status === 'fulfilled' ? modelsResult.value : [];
  const modelName = models.find((model) => model.model_id === run.model_id)?.display_name ?? run.model_id;

  let verify: VerifyReport | null = null;
  let verifyError: string | null = null;
  if (run.result) {
    try {
      verify = await verifyEngineRun(run.run_id);
    } catch (error) {
      verifyError = errorMessage(error);
    }
  }

  const result = run.result;
  const tone = stateTone(run.state, result?.verdict ?? run.verdict ?? null);
  const title = task?.title ?? run.task_id;
  const failureDetail = run.failure_detail?.trim() || null;

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <div className={styles.headText}>
          <p className={styles.crumb}>
            <Link href="/build/proof-lab">Proof Lab</Link>
            <span>/</span>
            <Link href="/build/proof-lab/runs">Runs</Link>
            <span>/</span>
            {shortHash(run.run_id, 8)}
          </p>
          <div className={styles.detailTitle}>
            <div>
              <h1>{title}</h1>
              <p>
                {modelName} · {run.provider_slug} · run <span className={styles.mono}>{run.run_id}</span>
              </p>
            </div>
          </div>
          <div className={styles.detailStatus}>
            <span className={styles.stateChip} data-tone={tone}>
              {stateLabel(run.state)}
            </span>
            {result ? (
              <span className={styles.stateChip} data-tone={result.verdict === 'PASS' ? 'good' : 'bad'}>
                {result.verdict}
              </span>
            ) : null}
            {run.chain_seq !== null && run.chain_seq !== undefined ? (
              <span className={styles.stateChip}>seq {run.chain_seq}</span>
            ) : null}
            <span className={styles.statusTime}>Created {formatDateTime(run.created_at)}</span>
          </div>
        </div>
        <div className={styles.headActions}>
          <Link className={styles.backLink} href="/build/proof-lab/runs">
            ← All runs
          </Link>
          <Link className={styles.primaryButton} href="/build/proof-lab/new">
            New Benchmark
          </Link>
        </div>
      </header>

      <section className={`${styles.panel} ${styles.section}`} aria-labelledby="run-overview">
        <div className={styles.sectionHead}>
          <div>
            <h2 id="run-overview">Execution overview</h2>
            <p>Read from the engine ledger; this page does not infer a state.</p>
          </div>
        </div>
        <dl className={styles.facts}>
          <div>
            <dt>Task</dt>
            <dd>
              <strong>{run.task_id}</strong> · v{run.task_version ?? '—'}
            </dd>
          </div>
          <div>
            <dt>Execution mode</dt>
            <dd>{run.execution_mode ?? '—'}</dd>
          </div>
          <div>
            <dt>Fixture</dt>
            <dd>{run.fixture_id ?? '—'}</dd>
          </div>
          <div>
            <dt>Requested by</dt>
            <dd>{run.requested_by ?? '—'}</dd>
          </div>
          <div>
            <dt>Budget cap</dt>
            <dd>{formatUsd(run.budget_cap_usd)}</dd>
          </div>
          <div>
            <dt>Measured cost</dt>
            <dd>{formatUsd(run.cost_usd, 6)}</dd>
          </div>
          <div>
            <dt>Evidence objects</dt>
            <dd>{run.evidence_count ?? run.evidence.length}</dd>
          </div>
          <div>
            <dt>Attempt</dt>
            <dd>{run.attempt ?? 0}</dd>
          </div>
          <div>
            <dt>Started</dt>
            <dd>{formatDateTime(run.started_at)}</dd>
          </div>
          <div>
            <dt>Finished</dt>
            <dd>{formatDateTime(run.finished_at)}</dd>
          </div>
          <div>
            <dt>Runner image</dt>
            <dd title={run.runner_image_digest ?? undefined}>{shortHash(run.runner_image_digest, 18)}</dd>
          </div>
          <div>
            <dt>Fixture commit</dt>
            <dd title={run.fixture_commit ?? undefined}>{shortHash(run.fixture_commit, 12)}</dd>
          </div>
        </dl>

        {run.failure_class ? (
          <div className={styles.failureNote}>
            <strong>{run.failure_class}</strong>
            <p>The engine stopped this run before a result was signed. No verdict was issued.</p>
            {failureDetail ? (
              <details>
                <summary>Engine failure detail</summary>
                <pre className={styles.hashBlock}>{failureDetail}</pre>
              </details>
            ) : null}
          </div>
        ) : null}
      </section>

      {run.state === 'QUEUED' ? (
        <section className={`${styles.panel} ${styles.section}`} aria-labelledby="execute-title">
          <div className={styles.sectionHead}>
            <div>
              <h2 id="execute-title">Queued run</h2>
              <p>The engine has accepted this run but has not started it.</p>
            </div>
            <span className={styles.stateChip} data-tone="active">
              {stateLabel(run.state)}
            </span>
          </div>
          <p className={styles.executeStatus}>
            Execution is an engine operation: it probes the provider, records the response, measures the run and
            verifies the evidence. This control only asks the engine to begin.
          </p>
          <ExecuteRunButton runId={run.run_id} />
        </section>
      ) : isActiveRun(run.state) ? (
        <section className={`${styles.panel} ${styles.section}`} aria-labelledby="active-title">
          <div className={styles.sectionHead}>
            <div>
              <h2 id="active-title">Run in progress</h2>
              <p>
                This is the state the engine reported when the page was rendered. Open the dashboard for the live
                ledger view; no progress percentage is invented here.
              </p>
            </div>
            <span className={styles.stateChip} data-tone="active">
              {stateLabel(run.state)}
            </span>
          </div>
          <Link className={styles.backLink} href="/build/proof-lab">
            Open the live dashboard
          </Link>
        </section>
      ) : null}

      <div className={styles.detailLayout}>
        <div className={styles.stack}>
          <section className={`${styles.panel} ${styles.section}`} id="verification" aria-labelledby="verification-title">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="verification-title">Verification</h2>
                <p>Recomputed by the engine at request time from the recorded evidence.</p>
              </div>
              {verify ? (
                <span className={styles.stateChip} data-tone={verify.valid ? 'good' : 'bad'}>
                  {verify.valid ? 'valid' : 'invalid'}
                </span>
              ) : null}
            </div>

            {!result ? (
              <div className={styles.empty}>
                <strong>No signed result</strong>
                The engine did not issue a verdict for this run, so there is no signature or evidence chain to
                verify.
              </div>
            ) : verifyError ? (
              <div className={styles.empty} role="alert">
                <strong>Verification could not be completed</strong>
                {verifyError}
              </div>
            ) : verify ? (
              <>
                <div className={styles.verifyBanner} data-valid={verify.valid ? 'true' : 'false'}>
                  <span className={styles.verifyIcon} aria-hidden="true">
                    {verify.valid ? <VerifiedBadgeIcon size={22} /> : <XMarkIcon size={22} />}
                  </span>
                  <div>
                    <strong>{verify.valid ? 'VERIFIED' : 'VERIFICATION FAILED'}</strong>
                    <p>
                      {verify.checks.filter((check) => check.passed).length} of {verify.checks.length} checks passed ·
                      chain seq {verify.chain.chain_seq ?? '—'} · key {verify.signature.key_id} (
                      {verify.signature.key_status})
                    </p>
                  </div>
                </div>

                <ul className={styles.checks}>
                  {verify.checks.map((check) => (
                    <li key={check.id}>
                      <span className={styles.checkMark} data-passed={check.passed ? 'true' : 'false'} aria-hidden="true">
                        {check.passed ? <CheckIcon size={10} /> : <XMarkIcon size={10} />}
                      </span>
                      <div className={styles.checkCopy}>
                        <span>{check.id}</span>
                        {check.detail ? <small>{check.detail}</small> : null}
                      </div>
                    </li>
                  ))}
                </ul>

                <dl className={`${styles.facts} ${styles.factsNarrow}`} style={{ marginTop: 14 }}>
                  <div>
                    <dt>Chain membership</dt>
                    <dd>{verify.chain.in_chain ? 'In chain' : 'Not in chain'}</dd>
                  </div>
                  <div>
                    <dt>Signature</dt>
                    <dd>{verify.signature.valid ? 'Valid' : 'Invalid'}</dd>
                  </div>
                  <div>
                    <dt>Record hash</dt>
                    <dd>{verify.record_hash.matches ? 'Matches payload' : 'Mismatch'}</dd>
                  </div>
                  <div>
                    <dt>Checks root</dt>
                    <dd>{verify.checks_root.matches_payload ? 'Matches payload' : 'Mismatch'}</dd>
                  </div>
                  <div>
                    <dt>Manifest</dt>
                    <dd>{verify.manifest.matches ? 'Matches evidence' : 'Mismatch'}</dd>
                  </div>
                  <div>
                    <dt>Evidence files</dt>
                    <dd>
                      {verify.evidence.filter((entry) => entry.present).length}/{verify.evidence.length} present ·{' '}
                      {verify.evidence.filter((entry) => entry.matches).length} match
                    </dd>
                  </div>
                </dl>

                <details style={{ marginTop: 12 }}>
                  <summary>Hash values</summary>
                  <Hash value={`record      ${verify.record_hash.recomputed}\nprev        ${verify.chain.prev_hash ?? '—'}\nchecks root ${verify.checks_root.recomputed}\nmanifest    ${verify.manifest.root_hash ?? '—'}`} />
                </details>
              </>
            ) : null}
          </section>

          <section className={`${styles.panel} ${styles.section}`} aria-labelledby="result-title">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="result-title">Result record</h2>
                <p>The signed payload the engine issued, if any.</p>
              </div>
            </div>

            {!result ? (
              <div className={styles.empty}>
                <strong>Unsigned</strong>
                This run has no result record. The absence of a verdict is not evidence of failure of the model; it
                means the engine did not sign a result.
              </div>
            ) : (
              <>
                <dl className={`${styles.facts} ${styles.factsNarrow}`}>
                  <div>
                    <dt>Verdict</dt>
                    <dd>
                      <strong>{result.verdict}</strong>
                    </dd>
                  </div>
                  <div>
                    <dt>Signed at</dt>
                    <dd>{formatDateTime(result.signed_at)}</dd>
                  </div>
                  <div>
                    <dt>Chain seq</dt>
                    <dd>{result.chain_seq}</dd>
                  </div>
                  <div>
                    <dt>Signature key</dt>
                    <dd>{result.sig_key_id}</dd>
                  </div>
                </dl>

                {result.checks.length > 0 ? (
                  <ul className={styles.checks} style={{ marginTop: 13 }}>
                    {result.checks.map((check) => (
                      <li key={check.name}>
                        <span className={styles.checkMark} data-passed={check.passed ? 'true' : 'false'} aria-hidden="true">
                          {check.passed ? <CheckIcon size={10} /> : <XMarkIcon size={10} />}
                        </span>
                        <div className={styles.checkCopy}>
                          <span>{check.name}</span>
                          <small>{check.passed ? 'passed' : 'failed'} · {check.evidence_hashes.length} evidence hash(es)</small>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <details style={{ marginTop: 12 }}>
                  <summary>Record hashes</summary>
                  <Hash value={`record    ${result.record_hash}\nprev      ${result.prev_hash}\nevidence  ${result.evidence_root_hash}\nsignature ${result.signature}`} />
                </details>
              </>
            )}
          </section>

          <section className={`${styles.panel} ${styles.section}`} aria-labelledby="steps-title">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="steps-title">Execution steps</h2>
                <p>What the engine recorded, in sequence.</p>
              </div>
              <span className={styles.stateChip}>{run.steps.length} steps</span>
            </div>

            {run.steps.length === 0 ? (
              <div className={styles.empty}>No steps were recorded for this run.</div>
            ) : (
              <ol className={styles.timeline}>
                {run.steps.map((step) => (
                  <li key={step.step_id}>
                    <span className={styles.stepIndex} aria-hidden="true">
                      {step.seq}
                    </span>
                    <div className={styles.stepCopy}>
                      <p>{step.message}</p>
                      <small>
                        {step.kind} · {step.level} · {formatDateTime(step.recorded_at)}
                      </small>
                      {step.detail && Object.keys(step.detail).length > 0 ? (
                        <details>
                          <summary>Detail</summary>
                          <pre className={styles.hashBlock}>{JSON.stringify(step.detail, null, 2)}</pre>
                        </details>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className={`${styles.panel} ${styles.section}`} aria-labelledby="measurements-title">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="measurements-title">Measurements</h2>
                <p>Token counts, latency and cost source as recorded by the engine.</p>
              </div>
            </div>

            {run.measurements.length === 0 ? (
              <div className={styles.empty}>No measurement was recorded. The run may not have reached the model.</div>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Tokens in</th>
                      <th>Tokens out</th>
                      <th>TTFT</th>
                      <th>Total</th>
                      <th>HTTP</th>
                      <th>Cost</th>
                      <th>Cost source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {run.measurements.map((measurement) => (
                      <tr key={`${measurement.run_id}-${measurement.sample_index}`}>
                        <td>{measurement.sample_index + 1}</td>
                        <td>{measurement.tokens_in ?? '—'}</td>
                        <td>{measurement.tokens_out ?? '—'}</td>
                        <td>{measurement.ttft_ms === null ? '—' : `${measurement.ttft_ms} ms`}</td>
                        <td>{measurement.total_ms === null ? '—' : `${measurement.total_ms} ms`}</td>
                        <td>{measurement.http_status ?? '—'}</td>
                        <td>{formatUsd(measurement.cost_usd, 6)}</td>
                        <td>{measurement.cost_source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className={`${styles.panel} ${styles.section}`} aria-labelledby="evidence-title">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="evidence-title">Evidence objects</h2>
                <p>Content-addressed files registered by the engine, and their manifest.</p>
              </div>
              <span className={styles.stateChip}>{run.evidence.length} objects</span>
            </div>

            {run.evidence.length === 0 ? (
              <div className={styles.empty}>No evidence object was registered for this run.</div>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>SHA-256</th>
                      <th>Kind</th>
                      <th>Size</th>
                      <th>Verified</th>
                    </tr>
                  </thead>
                  <tbody>
                    {run.evidence.map((evidence) => (
                      <tr key={evidence.evidence_id}>
                        <td className={styles.mono} title={evidence.sha256}>
                          {shortHash(evidence.sha256, 22)}
                        </td>
                        <td>{evidence.kind}</td>
                        <td>{formatBytes(evidence.bytes)}</td>
                        <td>{formatDateTime(evidence.verified_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {run.manifest ? (
              <dl className={`${styles.facts} ${styles.factsNarrow}`} style={{ marginTop: 13 }}>
                <div>
                  <dt>Manifest root</dt>
                  <dd title={run.manifest.root_hash}>{shortHash(run.manifest.root_hash, 24)}</dd>
                </div>
                <div>
                  <dt>Registered by</dt>
                  <dd>{run.manifest.created_by_role}</dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd>{formatDateTime(run.manifest.created_at)}</dd>
                </div>
                <div>
                  <dt>Verified</dt>
                  <dd>{formatDateTime(run.manifest.verified_at)}</dd>
                </div>
              </dl>
            ) : null}
          </section>
        </div>

        <aside className={styles.stack}>
          <section className={`${styles.panel} ${styles.section}`} aria-labelledby="chain-title">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="chain-title">Chain & signature</h2>
                <p>Recorded on the engine&apos;s result chain.</p>
              </div>
              <span className={styles.stateChip} data-tone={result ? 'good' : undefined}>
                {result ? 'signed' : 'unsigned'}
              </span>
            </div>

            {!result ? (
              <div className={styles.empty}>
                <strong>No signed record</strong>
                Nothing to place on the chain for this run.
              </div>
            ) : (
              <>
                <dl className={`${styles.facts} ${styles.factsNarrow}`}>
                  <div>
                    <dt>Chain seq</dt>
                    <dd>{result.chain_seq}</dd>
                  </div>
                  <div>
                    <dt>Signed at</dt>
                    <dd>{formatDateTime(result.signed_at)}</dd>
                  </div>
                </dl>
                <p className={styles.hashLabel}>RECORD HASH</p>
                <Hash value={result.record_hash} />
                <p className={styles.hashLabel}>PREVIOUS HASH</p>
                <Hash value={result.prev_hash} />
                <p className={styles.hashLabel}>SIGNATURE</p>
                <Hash value={result.signature} />
              </>
            )}
          </section>

          <section className={`${styles.panel} ${styles.section}`} aria-labelledby="request-title">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="request-title">Request</h2>
                <p>The parameters the engine accepted.</p>
              </div>
            </div>
            <dl className={`${styles.facts} ${styles.factsNarrow}`}>
              <div>
                <dt>Task version</dt>
                <dd>{run.task_version ?? '—'}</dd>
              </div>
              <div>
                <dt>Provider</dt>
                <dd>{run.provider_slug}</dd>
              </div>
              <div>
                <dt>Model</dt>
                <dd>{run.model_id}</dd>
              </div>
              <div>
                <dt>Idempotency</dt>
                <dd title={run.idempotency_key ?? undefined}>{shortHash(run.idempotency_key, 12)}</dd>
              </div>
              <div>
                <dt>Budget cap</dt>
                <dd>{formatUsd(run.budget_cap_usd)}</dd>
              </div>
              <div>
                <dt>Correlation</dt>
                <dd title={run.correlation_id ?? undefined}>{shortHash(run.correlation_id, 12)}</dd>
              </div>
            </dl>
          </section>

          <section className={`${styles.panel} ${styles.section}`} aria-labelledby="engine-note-title">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="engine-note-title">Engine note</h2>
              </div>
            </div>
            <p className={styles.engineNote}>
              <EngineIcon size={15} /> The public engine verification endpoint is not authenticated; this page is.
              Only signed-in workspace members can read a run through KNOUX Store.
            </p>
            <p className={styles.engineNote}>
              <ShieldCheckIcon size={15} /> A green state means the engine reported a valid signed record — not that
              a model is generally reliable.
            </p>
            <p className={styles.engineNote}>
              <ClockIcon size={15} /> Times are printed in UTC from engine timestamps.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
