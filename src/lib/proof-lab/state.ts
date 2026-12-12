/**
 * Client-visible state shapes for the Proof Lab server actions. Kept out of the
 * `'use server'` modules so those files export only async functions.
 */

export type BenchmarkFormState = {
  status: 'idle' | 'error';
  message: string;
};

export const INITIAL_BENCHMARK_STATE: BenchmarkFormState = {
  status: 'idle',
  message: '',
};

export type RunActionState = {
  status: 'idle' | 'success' | 'error';
  message: string;
};

export const INITIAL_RUN_ACTION_STATE: RunActionState = {
  status: 'idle',
  message: '',
};
