'use client';

import type { ProviderStatus } from '@/lib/build/types';
import { resolveExecutionMode, type ExecutionMode } from '@/lib/build/execution-mode';

/**
 * Default / Max at the point of creation, plus the saved default agent.
 *
 * The status line is the resolver's own reason, so Max never appears selected
 * while quietly running the default model: if the provider has no stronger
 * model, the control says so and shows the fallback.
 */
export function ExecutionModeControl({
  mode,
  providers,
  providerId,
  defaultAgentId,
  onMode,
  onDefaultAgent,
  disabled = false,
}: {
  mode: ExecutionMode;
  providers: readonly ProviderStatus[];
  providerId: string | null;
  defaultAgentId: string | null;
  onMode: (mode: ExecutionMode) => void;
  onDefaultAgent: (agentId: string | null) => void;
  disabled?: boolean;
}) {
  const provider = providers.find((candidate) => candidate.id === providerId) ?? null;
  const resolved = provider
    ? resolveExecutionMode({ mode, providerId: provider.id, models: provider.models })
    : null;

  return (
    <section className="dev-execution" aria-label="Execution mode and default agent" data-execution-mode={mode}>
      <div className="dev-knoux-modes" role="group" aria-label="Execution mode">
        <button
          type="button"
          className="dev-knoux-mode"
          data-mode="default"
          aria-pressed={mode === 'default'}
          disabled={disabled}
          onClick={() => onMode('default')}
        >
          <span className="dev-knoux-mode__name">DEFAULT</span>
          <span className="dev-knoux-mode__desc">Balanced compatible model</span>
        </button>
        <button
          type="button"
          className="dev-knoux-mode"
          data-mode="max"
          aria-pressed={mode === 'max'}
          disabled={disabled}
          onClick={() => onMode('max')}
        >
          <span className="dev-knoux-mode__name">MAX</span>
          <span className="dev-knoux-mode__desc">Strongest compatible model</span>
        </button>
      </div>
      <label className="dev-mini-label" htmlFor="dev-default-agent">
        Default agent
        <select
          id="dev-default-agent"
          value={defaultAgentId ?? ''}
          disabled={disabled}
          onChange={(event) => onDefaultAgent(event.target.value || null)}
        >
          <option value="">First available</option>
          {providers.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>{candidate.displayName}</option>
          ))}
        </select>
      </label>
      <p
        role="status"
        className="dev-compiler-note"
        data-resolution={resolved?.available ? (resolved.fallback ? 'fallback' : 'resolved') : 'unavailable'}
      >
        {resolved
          ? resolved.reason
          : 'Select an agent to resolve a real model for this build.'}
      </p>
    </section>
  );
}