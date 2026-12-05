import type { BuildWorkspaceState } from '@/lib/build/workspace-state';
import { currentWorkspaceVerificationChecks } from './verification-results';

/**
 * A display projection of observed facts; no status is promoted to success.
 *
 * `registryCount` is handed in rather than read here. The software registry is
 * the institution's catalogue: tens of kilobytes of published records that the
 * workspace shell, which is mounted on every Build route, has no reason to
 * download in order to print a number. The count is read on the server and
 * passed down, and it is absent when the caller did not measure it.
 */
export function workspaceFacts(state: BuildWorkspaceState, options: { registryCount?: number } = {}) {
  const refused = state.access === 'refused';
  const provider = state.ai.providers.find((item) => item.id === state.ai.providerId);
  const checks = currentWorkspaceVerificationChecks(state);
  const measured = state.engineering.selection;
  const generationState = state.engineering.plan ? 'GENERATION_VERIFIED' : state.engineering.stage;
  return {
    project: state.project?.name ?? (refused ? 'PROJECT WITHHELD' : 'PROJECT UNAVAILABLE'),
    adapter: refused ? 'SIGN IN REQUIRED' : state.adapter.id === 'pending' ? 'ADAPTER STATE UNKNOWN' : state.adapter.label,
    environment: state.adapter.id === 'pending' ? 'UNKNOWN' : state.adapter.environment.toUpperCase(),
    runtime: state.runtime.url ? state.runtime.status.toUpperCase() : 'NO RUNTIME REPORTED',
    provider: measured ? `${measured.providerId} / ${measured.modelId} · ${generationState}` : provider ? `${provider.displayName} · ${provider.status.toUpperCase()}` : refused ? 'STATE WITHHELD' : 'NO PROVIDER SELECTED',
    verification: checks.length ? `${checks.filter((check) => check.status === 'pass').length}/${checks.length} CHECKS PASS` : 'VERIFICATION NOT RUN',
    deployment: state.adapter.capabilities['deploy.history'] === 'available' ? 'HISTORY NOT READ' : state.adapter.capabilities['deploy.history']?.toUpperCase() ?? 'HISTORY UNKNOWN',
    registryCount: options.registryCount ?? null,
  };
}
