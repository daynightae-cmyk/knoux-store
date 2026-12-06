import type { OrbitNode, OrbitTone } from './ProviderOrbit';

/**
 * The router's orbital ring, projected from the facts the page already holds.
 *
 * The ring is a reading of the decision, not a second opinion about it: the
 * core is the model the router actually selected, and each node is a provider
 * the router actually evaluated, toned by what the router actually decided.
 * Before a decision exists the ring shows the provider registry's real
 * configured/absent state and says so; a public deployment that refuses the
 * provider list leaves the ring empty rather than filling it with invented
 * machines.
 */

export type RouterOrbitProvider = {
  id: string;
  displayName: string;
  configured: boolean;
  status: string;
};

export type RouterOrbitDecision = {
  status: 'resolved' | 'unavailable';
  selected: { providerId: string; modelId: string; displayName?: string } | null;
  candidates: readonly { providerId: string; modelId: string; accepted: boolean }[];
  fallbackChain: readonly { providerId: string; modelId: string }[];
  blocker: string | null;
};

export type RouterOrbit = {
  nodes: OrbitNode[];
  coreLabel: string;
  coreDetail: string;
  ariaLabel: string;
};

function decisionTone(decision: RouterOrbitDecision, providerId: string): OrbitTone | null {
  const mine = decision.candidates.filter((candidate) => candidate.providerId === providerId);
  if (!mine.length) return null;
  if (decision.selected?.providerId === providerId) return 'selected';
  if (mine.some((candidate) => candidate.accepted)) return 'accepted';
  return 'rejected';
}

/**
 * The ring holds at most six nodes, so what it keeps has to be the part that
 * matters: the route first, then the providers that are actually configured.
 * Slicing the registry in declaration order would hide the two configured local
 * runtimes behind eleven unconfigured ones.
 */
const TONE_ORDER: Record<OrbitTone, number> = {
  selected: 0,
  accepted: 1,
  rejected: 2,
  configured: 3,
  absent: 4,
};

function keepMostRelevant(nodes: OrbitNode[]): OrbitNode[] {
  return nodes
    .map((node, index) => ({ node, index }))
    .sort((a, b) => TONE_ORDER[a.node.tone] - TONE_ORDER[b.node.tone] || a.index - b.index)
    .slice(0, 6)
    .map((entry) => entry.node);
}

export function routerOrbit(
  providers: readonly RouterOrbitProvider[],
  decision: RouterOrbitDecision | null,
  mode: 'auto' | 'manual',
): RouterOrbit {
  const configuredCount = providers.filter((provider) => provider.configured).length;

  const registryNodes: OrbitNode[] = providers.map((provider) => {
    const tone = decision ? decisionTone(decision, provider.id) : null;
    return {
      id: provider.id,
      label: provider.displayName,
      detail: `${provider.displayName} · ${provider.status.toUpperCase()}`,
      tone: tone ?? (provider.configured ? 'configured' : 'absent'),
    };
  });

  /**
   * A refused deployment sends no provider registry, but a router decision
   * still names the providers it evaluated. Draw the ring from those rather
   * than leaving an empty stage.
   */
  const fromDecision: OrbitNode[] = decision
    ? [...new Set(decision.candidates.map((candidate) => candidate.providerId))].map((providerId) => {
        const tone = decisionTone(decision, providerId) ?? 'accepted';
        return { id: providerId, label: providerId, detail: `${providerId} · ${tone}`, tone };
      })
    : [];

  const nodes = keepMostRelevant(registryNodes.length ? registryNodes : fromDecision);

  if (!decision) {
    return {
      nodes,
      coreLabel: 'ROUTER',
      coreDetail: mode.toUpperCase(),
      ariaLabel: providers.length
        ? `Provider ring: ${configuredCount} of ${providers.length} providers configured, around the ${mode.toUpperCase()} router.`
        : 'Provider ring: no providers detected.',
    };
  }

  if (decision.status === 'resolved' && decision.selected) {
    return {
      nodes,
      coreLabel: decision.selected.modelId,
      coreDetail: decision.selected.providerId,
      ariaLabel: `Route resolved: ${decision.selected.modelId} on ${decision.selected.providerId}, chosen from ${decision.candidates.length} candidates.`,
    };
  }

  return {
    nodes,
    coreLabel: 'UNAVAILABLE',
    coreDetail: 'NO ROUTE',
    ariaLabel: `No route resolved. ${decision.blocker ?? 'No provider was eligible for this request.'}`,
  };
}