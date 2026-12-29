export const LIVING_SIGIL_STATES = [
  'dormant',
  'awakening',
  'initializing',
  'processing',
  'waiting',
  'success',
  'error',
  'cancelled',
] as const;

export type LivingSigilState = (typeof LIVING_SIGIL_STATES)[number];
export type LivingSigilContext = 'full-page' | 'compact' | 'section-transition' | 'preview' | 'indicator';

export type LivingSigilSnapshot = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  stage: string;
  error: string | null;
  previewReadiness: 'idle' | 'loading' | 'ready' | 'error';
  routePending?: boolean;
  terminalActive?: boolean;
};

/**
 * The only lifecycle-to-Sigil mapping. Presentation contexts change geometry,
 * never this state derivation. Runtime URLs and completed proposals deliberately
 * do not prove success: only the actual preview document readiness does.
 */
export function deriveLivingSigilState(snapshot: LivingSigilSnapshot): LivingSigilState {
  if (snapshot.stage === 'CANCELLED') return 'cancelled';
  if (snapshot.error || snapshot.status === 'error' || snapshot.stage === 'PROVIDER_BLOCKED' || snapshot.previewReadiness === 'error') return 'error';
  if (snapshot.routePending) return 'awakening';
  if (snapshot.status === 'loading' || snapshot.stage === 'RESOLVING' || snapshot.stage === 'ROUTING') return 'initializing';
  if (snapshot.stage === 'GENERATING' || snapshot.stage === 'EXECUTING' || snapshot.previewReadiness === 'loading' || snapshot.terminalActive) return 'processing';
  if (snapshot.previewReadiness === 'ready') return 'success';
  if (snapshot.stage === 'REVIEWING' || snapshot.stage === 'PLANNED' || snapshot.stage === 'COMPLETE') return 'waiting';
  return 'dormant';
}
