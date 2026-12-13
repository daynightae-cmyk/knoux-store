/**
 * Wire types for the independent KNOUX PROOF LAB engine.
 *
 * These describe the JSON the engine actually returns — not a speculative
 * contract. Numeric columns are emitted by Postgres as strings in several
 * places (budget, cost, token counts), so those fields stay nullable and
 * permissive and are normalised at the display edge rather than silently
 * coerced into a number that may be `NaN`.
 */

export type Numeric = number | string | null;

export type Verdict = 'PASS' | 'FAIL';

export type RunState =
  | 'QUEUED'
  | 'VALIDATING'
  | 'SCHEDULED'
  | 'RUNNING'
  | 'VERIFYING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'TIMED_OUT'
  | 'ABORTED_BUDGET'
  | 'ABORTED_INFRA';

export type RunSummary = {
  run_id: string;
  task_id: string;
  task_version?: number;
  model_id: string;
  provider_slug: string;
  state: RunState | string;
  budget_cap_usd?: Numeric;
  cost_usd?: Numeric;
  requested_by?: string | null;
  created_at: string;
  started_at?: string | null;
  finished_at?: string | null;
  failure_class?: string | null;
  failure_detail?: string | null;
  verdict?: Verdict | string | null;
  record_hash?: string | null;
  chain_seq?: Numeric;
  signed_at?: string | null;
  evidence_count?: number | null;
};

export type EngineDashboard = {
  counts: {
    completed: number;
    active: number;
    failed: number;
    stopped: number;
    total: number;
    total_cost_usd: string;
  };
  verdicts: Array<{ verdict: string; n: number }>;
  recent: RunSummary[];
  connections: { total: number; active: number };
};

export type TaskSummary = {
  task_id: string;
  category: string;
  title: string;
  description: string;
  is_active: boolean;
  run_count: number;
  pass_count: number;
  readiness: string | null;
};

export type TaskVersion = {
  version: number;
  spec: unknown;
  fixture_id: string | null;
  is_active: boolean;
  created_at: string;
};

export type TaskDetail = {
  task_id: string;
  category: string;
  title: string;
  description: string;
  is_active: boolean;
  versions: TaskVersion[];
};

export type PriceSnapshot = {
  input_usd_per_mtoken: Numeric;
  output_usd_per_mtoken: Numeric;
  context_window_tokens: Numeric;
  max_completion_tokens: Numeric;
  captured_at: string;
  classification: string;
};

export type ModelOffer = {
  offer_id: string;
  model_id: string;
  provider_slug: string;
  is_available: boolean | null;
  base_url: string;
  region: string;
  price: PriceSnapshot | null;
};

export type ModelClaim = {
  model_id: string;
  claim_type: string;
  claim_value_json: unknown;
  classification: string;
};

export type ModelSummary = {
  model_id: string;
  display_name: string;
  publisher_slug: string;
  publisher_name: string;
  is_open_weight: boolean;
  offers: ModelOffer[];
  claims: ModelClaim[];
};

export type PassportSummary = {
  passport_id: string;
  model_id: string;
  provider_slug: string;
  version: number;
  claimed_facts: Record<string, unknown>;
  measured_facts: {
    checks?: Array<{ name: string; passed: boolean; evidence_hashes: string[] }>;
    verdict?: string;
    tokens?: { input: string; output: string };
    samples?: number;
    [key: string]: unknown;
  };
  deltas?: Array<{ fact: string; status: string; claimed: unknown; measured: unknown }>;
  limitations?: string;
  run_ids: string[];
  artifact_hash: string;
  sig_key_id: string;
  built_at: string;
  published_at: string | null;
};

export type EngineMeta = {
  product: string;
  version: string;
  canonicalization: string;
  signature: string;
  keys: Array<{
    key_id: string;
    alg: string;
    public_key: string;
    status: string;
    not_before: string | null;
    not_after: string | null;
    revoked_at: string | null;
    reason: string | null;
  }>;
  head: Array<{
    chain_id: string;
    head_hash: string;
    head_seq: string;
    updated_at: string;
  }>;
  counts: {
    models: number;
    tasks: number;
    runs: number;
    results: number;
    passports: number;
    sources: number;
    ready_fixtures: number;
  };
};

export type RunStep = {
  step_id: string;
  run_id: string;
  seq: number;
  kind: string;
  level: string;
  message: string;
  detail: Record<string, unknown>;
  recorded_at: string;
};

export type RunMeasurement = {
  run_id: string;
  sample_index: number;
  tokens_in: Numeric;
  tokens_out: Numeric;
  cost_usd: Numeric;
  cost_source: string;
  ttft_ms: number | null;
  total_ms: number | null;
  retries: number;
  http_status: number | null;
  provider_reported: Record<string, unknown> | null;
  local_measured: Record<string, unknown> | null;
  model_version: string | null;
  endpoint_url: string | null;
  measured_at: string;
  price_snapshot_id: string | null;
};

export type EvidenceObject = {
  evidence_id: string;
  sha256: string;
  kind: string;
  mime_type: string;
  bytes: Numeric;
  storage_uri: string;
  registered_by: string;
  created_at: string;
  verified_at: string | null;
};

export type EvidenceManifest = {
  root_hash: string;
  created_by_role: string;
  created_at: string;
  verified_at: string | null;
};

export type ResultCheck = {
  name: string;
  passed: boolean;
  evidence_hashes: string[];
};

export type ResultRecord = {
  result_id: string;
  verdict: Verdict | string;
  checks: ResultCheck[];
  evidence_root_hash: string;
  record_hash: string;
  chain_seq: Numeric;
  prev_hash: string;
  sig_key_id: string;
  signature: string;
  signed_at: string;
  created_at: string;
};

export type RunDetail = RunSummary & {
  endpoint_id?: string | null;
  fixture_id?: string | null;
  fixture_commit?: string | null;
  model_version?: string | null;
  execution_mode?: string | null;
  image_digest?: string | null;
  runner_image_digest?: string | null;
  requested_by_user?: string | null;
  workspace_id?: string | null;
  idempotency_key?: string | null;
  correlation_id?: string | null;
  attempt?: number;
  cancel_requested?: boolean;
  params?: Record<string, unknown> | null;
  steps: RunStep[];
  measurements: RunMeasurement[];
  evidence: EvidenceObject[];
  manifest: EvidenceManifest | null;
  result: ResultRecord | null;
};

export type VerifyCheck = {
  id: string;
  passed: boolean;
  detail?: string;
};

export type VerifyReport = {
  run_id: string;
  valid: boolean;
  checks: VerifyCheck[];
  chain: {
    chain_seq: number | null;
    prev_hash: string | null;
    record_hash: string | null;
    head_seq: number | null;
    in_chain: boolean;
  };
  signature: {
    valid: boolean;
    key_id: string;
    public_key: string;
    key_status: string;
  };
  evidence: Array<{
    sha256: string;
    present: boolean;
    matches: boolean;
    verified_at: string | null;
  }>;
  checks_root: { recomputed: string; matches_payload: boolean };
  manifest: { root_hash: string | null; recomputed: string | null; matches: boolean };
  record_hash: { recomputed: string; matches: boolean };
  payload: Record<string, unknown> | null;
};

export type CreateRunInput = {
  task_id: string;
  task_version: number;
  model_id: string;
  provider_slug: string;
  connection_id: string;
  budget_cap_usd: number;
  idempotency_key?: string;
};

export type CreatedRun = {
  run_id: string;
  state: string;
  task_id: string;
  model_id: string;
  provider_slug: string;
  created_at: string;
  execution: string;
};
