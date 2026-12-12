'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { executeRunAction } from '@/lib/proof-lab/actions';
import { INITIAL_RUN_ACTION_STATE } from '@/lib/proof-lab/state';
import styles from './proof-lab-admin.module.css';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button className={styles.primaryButton} type="submit" disabled={pending}>
      {pending ? 'Submitting…' : '▶ Execute queued run'}
    </button>
  );
}

export function ExecuteRunButton({ runId }: { runId: string }) {
  const [state, action] = useActionState(executeRunAction, INITIAL_RUN_ACTION_STATE);
  const router = useRouter();

  useEffect(() => {
    if (state.status === 'success') router.refresh();
  }, [router, state.status]);

  return (
    <form className={styles.executeForm} action={action}>
      <input type="hidden" name="run_id" value={runId} />
      <Submit />
      {state.status !== 'idle' ? (
        <p className={styles.executeStatus} data-status={state.status} role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
