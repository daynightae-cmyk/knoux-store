import type { AIModelDefinition } from './types';

/**
 * Default / Max execution-mode resolution.
 *
 * This is deliberately separate from the generation profile (FAST/BALANCED/
 * DEEP/MAX output controls) and from the PRO/STANDARD orchestration mode. The
 * execution mode answers one question only: **which model does this provider
 * actually run for this build?**
 *
 * "Max" must never be a label that sends the default model. It selects the
 * strongest compatible model the *selected* provider exposes, and if the
 * provider has no stronger model it says so and falls back to Default rather
 * than pretending. The resolver never switches provider: spending more money
 * on a different provider is a customer decision, not a routing side effect.
 */

export type ExecutionMode = 'default' | 'max';

export type ExecutionCandidate = Pick<
  AIModelDefinition,
  'id' | 'label' | 'contextWindow' | 'supportsTools' | 'supportsVision'
> & { tags?: readonly string[] };

export type ExecutionResolution =
  | {
      available: true;
      mode: ExecutionMode;
      providerId: string;
      modelId: string;
      modelLabel: string;
      /** True when Max could not be honoured and Default was used instead. */
      fallback: boolean;
      reason: string;
    }
  | {
      available: false;
      mode: ExecutionMode;
      providerId: string | null;
      reason: string;
    };

export function isExecutionMode(value: unknown): value is ExecutionMode {
  return value === 'default' || value === 'max';
}

/** Deprecated models are never selected, whatever their score. */
function isEligible(model: ExecutionCandidate): boolean {
  return !(model.tags ?? []).some((tag) => tag.toLowerCase() === 'deprecated');
}

/**
 * A capability score, not a price.
 *
 * Price is deliberately absent: the store does not publish provider prices, and
 * treating a higher price as "stronger" would let Max silently spend more. The
 * score uses only facts the provider declares about the model.
 */
export function capabilityScore(model: ExecutionCandidate): number {
  const context = model.contextWindow && model.contextWindow > 0 ? Math.log2(model.contextWindow) : 0;
  const tools = model.supportsTools ? 2 : 0;
  const vision = model.supportsVision ? 1 : 0;
  const reasoning = (model.tags ?? []).some((tag) => /reason|max|thinking|pro/i.test(tag)) ? 3 : 0;
  return context + tools + vision + reasoning;
}

function ascending(models: readonly ExecutionCandidate[]): ExecutionCandidate[] {
  return [...models]
    .filter(isEligible)
    .sort((a, b) => capabilityScore(a) - capabilityScore(b) || a.id.localeCompare(b.id));
}

export function resolveExecutionMode(input: {
  mode: ExecutionMode;
  providerId: string | null;
  models: readonly ExecutionCandidate[];
}): ExecutionResolution {
  const { mode, providerId } = input;
  if (!providerId) {
    return { available: false, mode, providerId: null, reason: 'Select a provider before choosing an execution mode.' };
  }
  const ranked = ascending(input.models);
  if (ranked.length === 0) {
    return { available: false, mode, providerId, reason: 'This provider exposes no compatible models, so neither mode can run.' };
  }

  const strongest = ranked[ranked.length - 1];
  const toolCapable = ranked.filter((model) => model.supportsTools);
  const balancedPool = toolCapable.length ? toolCapable : ranked;
  // The upper-middle of the pool: never the weakest, never the strongest.
  const balanced = balancedPool[Math.ceil((balancedPool.length - 1) / 2)];

  if (mode === 'default') {
    return {
      available: true,
      mode,
      providerId,
      modelId: balanced.id,
      modelLabel: balanced.label,
      fallback: false,
      reason: `Default resolves to ${balanced.label}, the balanced compatible model for this provider.`,
    };
  }

  if (strongest.id === balanced.id) {
    return {
      available: true,
      mode,
      providerId,
      modelId: balanced.id,
      modelLabel: balanced.label,
      fallback: true,
      reason: 'Max is not available for this provider: the strongest compatible model is the default, so Default is used.',
    };
  }

  return {
    available: true,
    mode,
    providerId,
    modelId: strongest.id,
    modelLabel: strongest.label,
    fallback: false,
    reason: `Max resolves to ${strongest.label}, the strongest compatible model this provider exposes.`,
  };
}

/**
 * Which provider/agent a build runs on.
 *
 * The per-build override wins for one build; otherwise the saved default is
 * used; otherwise the first available provider. The saved preference is never
 * overwritten by an override.
 */
export function resolveAgentSelection(input: {
  availableProviderIds: readonly string[];
  preferredAgentId: string | null;
  overrideAgentId?: string | null;
}): string | null {
  const { availableProviderIds, preferredAgentId, overrideAgentId } = input;
  const available = (id: string | null | undefined) => Boolean(id) && availableProviderIds.includes(id as string);
  if (available(overrideAgentId)) return overrideAgentId as string;
  if (available(preferredAgentId)) return preferredAgentId as string;
  return availableProviderIds[0] ?? null;
}