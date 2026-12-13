import type { Metadata } from 'next';
import Link from 'next/link';
import { randomUUID } from 'node:crypto';
import {
  BenchmarkForm,
  type BenchmarkModelChoice,
  type BenchmarkTaskChoice,
} from '@/components/proof-lab/admin/BenchmarkForm';
import {
  PROOF_LAB_CONNECTION_ID,
  PROOF_LAB_DEFAULT_PROVIDER,
  ProofLabEngineError,
  getEngineModels,
  getEngineTasks,
} from '@/lib/proof-lab/engine';
import { formatUsd, selectModelOffer } from '@/lib/proof-lab/model';
import { pageMetadata } from '@/lib/metadata';
import { requireProofLabUser } from '@/lib/proof-lab/session';
import styles from '@/components/proof-lab/admin/proof-lab-admin.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...pageMetadata(
    'New Benchmark',
    'Create a benchmark run on the independent KNOUX Proof Lab evaluation engine.',
    '/build/proof-lab/new',
  ),
  robots: { index: false, follow: false },
};

export default async function NewBenchmarkPage() {
  await requireProofLabUser('/build/proof-lab/new');

  let models: Awaited<ReturnType<typeof getEngineModels>> = [];
  let tasks: Awaited<ReturnType<typeof getEngineTasks>> = [];
  let loadError: string | null = null;

  try {
    [models, tasks] = await Promise.all([getEngineModels(), getEngineTasks()]);
  } catch (error) {
    loadError =
      error instanceof ProofLabEngineError
        ? error.message
        : 'The Proof Lab engine could not be read, so the catalog is unavailable.';
  }

  const ready: BenchmarkTaskChoice[] = tasks
    .filter((task) => task.readiness === 'READY' && task.is_active)
    .map((task) => ({ id: task.task_id, title: task.title, category: task.category }))
    .sort((a, b) => a.id.localeCompare(b.id));

  const choices: BenchmarkModelChoice[] = [];
  for (const model of models) {
    const offer = selectModelOffer(model, PROOF_LAB_DEFAULT_PROVIDER);
    if (!offer) continue;
    if (PROOF_LAB_DEFAULT_PROVIDER && offer.provider_slug !== PROOF_LAB_DEFAULT_PROVIDER) continue;
    choices.push({
      id: model.model_id,
      name: model.display_name,
      provider: offer.provider_slug,
      inputPrice: formatUsd(offer.price?.input_usd_per_mtoken),
      outputPrice: formatUsd(offer.price?.output_usd_per_mtoken),
    });
  }
  choices.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <div className={styles.headText}>
          <p className={styles.crumb}>
            <Link href="/build/proof-lab">Proof Lab</Link>
            <span>/</span>
            New Benchmark
          </p>
          <h1>New Benchmark</h1>
          <p>
            Create a run against the independent evaluation engine. Execution, measurement and signing happen
            there — this form only submits the request.
          </p>
        </div>
        <div className={styles.headActions}>
          <Link className={styles.backLink} href="/build/proof-lab">
            ← Dashboard
          </Link>
        </div>
      </header>

      {loadError ? (
        <section className={styles.errorPanel} role="alert">
          <h2>The catalog could not be loaded</h2>
          <p>{loadError}</p>
          <Link className={styles.backLink} href="/build/proof-lab/new">
            Try again
          </Link>
        </section>
      ) : (
        <div className={styles.split}>
          <section className={`${styles.panel} ${styles.formPanel}`} aria-label="Benchmark configuration">
            <BenchmarkForm
              models={choices}
              tasks={ready}
              provider={PROOF_LAB_DEFAULT_PROVIDER}
              connectionConfigured={PROOF_LAB_CONNECTION_ID !== ''}
              idempotencyKey={randomUUID()}
            />
          </section>

          <aside className={`${styles.panel} ${styles.asidePanel}`} aria-labelledby="new-benchmark-brief">
            <h2 id="new-benchmark-brief">What this creates</h2>
            <p>
              A benchmark is a durable record on the engine ledger, not a client-side progress bar. These are the
              only steps this interface can honestly hand to you.
            </p>

            <dl className={styles.asideFacts}>
              <div>
                <dt>Model offers</dt>
                <dd>{choices.length}</dd>
              </div>
              <div>
                <dt>Runnable tasks</dt>
                <dd>{ready.length}</dd>
              </div>
              <div>
                <dt>Provider</dt>
                <dd>{PROOF_LAB_DEFAULT_PROVIDER || 'engine default'}</dd>
              </div>
              <div>
                <dt>Connection</dt>
                <dd>{PROOF_LAB_CONNECTION_ID ? 'Configured' : 'Missing'}</dd>
              </div>
            </dl>

            <ol className={styles.briefList}>
              <li>
                <strong>A run is opened</strong> with the chosen task version, model, provider and a hard budget cap.
              </li>
              <li>
                <strong>The engine validates</strong> task readiness, the provider offer, the connection and the
                budget before any model call.
              </li>
              <li>
                <strong>Execution is measured</strong> by the engine: tokens, latency, HTTP status and the raw provider
                response become evidence.
              </li>
              <li>
                <strong>Verification is real</strong>. A result is signed only when the evidence checks pass; a
                passport is published only from such a result.
              </li>
            </ol>
          </aside>
        </div>
      )}
    </div>
  );
}
