'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { createBenchmarkAction } from '@/lib/proof-lab/actions';
import { INITIAL_BENCHMARK_STATE } from '@/lib/proof-lab/state';
import styles from './proof-lab-admin.module.css';

export type BenchmarkModelChoice = {
  id: string;
  name: string;
  provider: string;
  inputPrice: string;
  outputPrice: string;
};

export type BenchmarkTaskChoice = {
  id: string;
  title: string;
  category: string;
};

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className={styles.primaryButton} type="submit" disabled={disabled || pending}>
      {pending ? 'Creating run…' : 'Create Benchmark'}
    </button>
  );
}

export function BenchmarkForm({
  models,
  tasks,
  provider,
  connectionConfigured,
  idempotencyKey,
}: {
  models: BenchmarkModelChoice[];
  tasks: BenchmarkTaskChoice[];
  provider: string;
  connectionConfigured: boolean;
  idempotencyKey: string;
}) {
  const [state, formAction] = useActionState(createBenchmarkAction, INITIAL_BENCHMARK_STATE);
  const [modelId, setModelId] = useState(models[0]?.id ?? '');

  const selected = models.find((model) => model.id === modelId);
  const blocked = !connectionConfigured || models.length === 0 || tasks.length === 0;

  return (
    <form className={styles.form} action={formAction}>
      <div className={styles.formGrid}>
        <label className={styles.field}>
          <span>Model</span>
          <select
            name="model_id"
            value={modelId}
            onChange={(event) => setModelId(event.target.value)}
            required
            disabled={models.length === 0}
          >
            {models.length === 0 ? <option value="">No model offer is available</option> : null}
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </select>
          <small>
            {selected
              ? `${selected.provider} · input ${selected.inputPrice}/M · output ${selected.outputPrice}/M`
              : 'Prices are read from the engine catalog.'}
          </small>
        </label>

        <label className={styles.field}>
          <span>Benchmark task</span>
          <select name="task_id" required defaultValue={tasks[0]?.id ?? ''} disabled={tasks.length === 0}>
            {tasks.length === 0 ? <option value="">No task is READY</option> : null}
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.id} — {task.title} ({task.category})
              </option>
            ))}
          </select>
          <small>Only tasks whose fixture is READY are listed. The engine checks this again.</small>
        </label>
      </div>

      <label className={styles.field}>
        <span>Budget cap (USD)</span>
        <input
          type="number"
          name="budget_cap_usd"
          min="0.01"
          max="100"
          step="0.01"
          defaultValue="0.05"
          required
          inputMode="decimal"
        />
        <small>
          A hard ceiling. The engine stops the run when measured cost reaches it; it never charges beyond the cap.
          Caps above $100 require owner approval outside this interface.
        </small>
      </label>

      <input type="hidden" name="idempotency_key" defaultValue={idempotencyKey} />

      {!connectionConfigured ? (
        <p className={styles.notice} role="status">
          No provider connection is configured on this deployment, so a run cannot be created from here.
        </p>
      ) : null}

      {state.status === 'error' ? (
        <p className={styles.error} role="alert">
          {state.message}
        </p>
      ) : null}

      <div className={styles.formFoot}>
        <SubmitButton disabled={blocked} />
        <Link className={styles.cancelLink} href="/build/proof-lab">
          Cancel
        </Link>
        <span className={styles.connectionNote}>
          Routed through <strong>{provider || 'the engine default'}</strong> · connection{' '}
          {connectionConfigured ? 'configured' : 'missing'}
        </span>
      </div>
    </form>
  );
}
