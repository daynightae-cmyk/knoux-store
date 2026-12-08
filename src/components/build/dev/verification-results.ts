import type { VerificationSnapshot } from '@/lib/build/types';
import type { BuildWorkspaceState } from '@/lib/build/workspace-state';

/** Unknown or different source identity can never carry a previous PASS. */
export function mergeVerificationResults(previous: VerificationSnapshot | null, incoming: VerificationSnapshot): VerificationSnapshot {
  const prior = incoming.sourceState === 'clean' && previous?.sourceState === 'clean' && incoming.headSha && previous.headSha === incoming.headSha ? previous.checks : [];
  const incomingIds = new Set(incoming.checks.map((check) => check.id));
  return { ...incoming, checks: [...prior.filter((check) => !incomingIds.has(check.id)), ...incoming.checks] };
}

export function verificationChecksAtHead(snapshot: VerificationSnapshot | null, headSha: string | null | undefined, projectRef: string | null | undefined, dirty?: boolean | null) {
  return !projectRef && dirty === false && snapshot?.sourceState === 'clean' && headSha && snapshot.headSha === headSha ? snapshot.checks : [];
}

/** A shared display boundary: availability and clean, native source identity are required. */
export function currentWorkspaceVerificationChecks(state: Pick<BuildWorkspaceState, 'verification' | 'git' | 'projectRef'>) {
  return state.git?.available ? verificationChecksAtHead(state.verification, state.git.headSha, state.projectRef, state.git.dirty) : [];
}

const RELEASE_CHECKS = ['build', 'lint', 'typecheck', 'test'] as const;
type MeasuredCheck = { id: string; status: string; exitCode?: number | null; ranAt?: string | null };

function hasFreshReceipt(check: MeasuredCheck | undefined, capturedAt: string | undefined): check is MeasuredCheck {
  if (!check || !['pass', 'fail'].includes(check.status) || check.exitCode === null || check.exitCode === undefined || !check.ranAt || !capturedAt) return false;
  const ranAt = Date.parse(check.ranAt);
  const captured = Date.parse(capturedAt);
  return Number.isFinite(ranAt) && Number.isFinite(captured) && ranAt <= captured;
}

/** Build measurement requires the current checkout's own completed Build receipt. */
export function currentBuildReceipt(checks: readonly MeasuredCheck[], capturedAt?: string) {
  const build = checks.find((check) => check.id === 'build');
  return hasFreshReceipt(build, capturedAt) ? build : null;
}

/** Release readiness is complete only when all four current-source receipts exist. */
export function releaseReadiness(checks: readonly MeasuredCheck[], capturedAt?: string) {
  const byId = new Map(checks.map((check) => [check.id, check]));
  const complete = RELEASE_CHECKS.every((id) => hasFreshReceipt(byId.get(id), capturedAt));
  const build = byId.get('build');
  if (!complete) return { label: 'Build', status: hasFreshReceipt(build, capturedAt) ? build.status.toUpperCase() : 'NOT RUN' };
  return { label: 'Release Readiness', status: RELEASE_CHECKS.some((id) => byId.get(id)?.status !== 'pass') ? 'FAIL' : 'PASS' };
}
