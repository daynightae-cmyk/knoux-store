/**
 * Pure orbital projection helpers for Router v2 (`/build/ai/router`).
 *
 * Derives provider ordering, identity accents, geometry, and honest state
 * summaries strictly from the real adapter registry, `/api/build/ai/providers`
 * health responses, and workspace state. Nothing here fabricates a provider,
 * connection, model, or count.
 */

export type OrbitalRegistryEntry = {
  providerId: string;
  displayName: string;
  transport: string;
};

export type OrbitalHealthInput = {
  providerId: string;
  displayName?: string;
  transport?: string;
  configured?: boolean;
  auth?: string;
  discovery?: string;
  generation?: string;
  streaming?: string;
  modelCount?: number | null;
  latencyMs?: number | null;
  lastTestedAt?: string | null;
  models?: readonly { id: string; name?: string }[];
};

/**
 * The workspace's provider state, as `ProviderStatus` actually reports it.
 *
 * This deliberately mirrors the real field (`displayName`) rather than a
 * private synonym: the page hands `state.ai.providers` straight in, and a
 * translation layer here would be a second place to keep the shape in step.
 */
export type OrbitalWorkspaceProvider = {
  id: string;
  displayName: string;
  configured: boolean;
  models?: readonly { id: string; name?: string }[];
};

export type OrbitalProviderNode = {
  providerId: string;
  displayName: string;
  transport: string;
  configured: boolean;
  auth: string;
  discovery: string;
  generation: string;
  streaming: string;
  modelCount: number | null;
  latencyMs: number | null;
  sampleModelId: string | null;
  accent: string;
  shortCode: string;
  statusLabel: 'VERIFIED' | 'CONFIGURED' | 'DEGRADED' | 'FAILED' | 'UNCONFIGURED';
};

export type OrbitalNodeGeometry = {
  xPct: number;
  yPct: number;
  svgX: number;
  svgY: number;
  angleDeg: number;
};

type ProviderIdentity = {
  accent: string;
  shortCode: string;
};

const DEFAULT_IDENTITY: ProviderIdentity = {
  accent: '#b794f4',
  shortCode: 'AI',
};

export const PROVIDER_IDENTITIES: Readonly<Record<string, ProviderIdentity>> = {
  openai: { accent: '#10a37f', shortCode: 'OAI' },
  anthropic: { accent: '#d97757', shortCode: 'ANT' },
  gemini: { accent: '#4285f4', shortCode: 'GEM' },
  openrouter: { accent: '#6366f1', shortCode: 'OR' },
  groq: { accent: '#f55036', shortCode: 'GRQ' },
  mistral: { accent: '#ff7000', shortCode: 'MIS' },
  deepseek: { accent: '#4d6bfe', shortCode: 'DSK' },
  qwen: { accent: '#615ced', shortCode: 'QWN' },
  grok: { accent: '#e2e8f0', shortCode: 'GRK' },
  'opencode-go': { accent: '#a855f7', shortCode: 'OCG' },
  'opencode-console-v2': { accent: '#c084fc', shortCode: 'OC2' },
  ollama: { accent: '#f8fafc', shortCode: 'OLL' },
  'lm-studio': { accent: '#38bdf8', shortCode: 'LMS' },
  'custom-openai': { accent: '#e879f9', shortCode: 'CST' },
  nvidia: { accent: '#76b900', shortCode: 'NV' },
};

export function providerIdentity(providerId: string, displayName?: string): ProviderIdentity {
  const known = PROVIDER_IDENTITIES[providerId];
  if (known) return known;
  const clean = (displayName || providerId)
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase();
  return {
    accent: DEFAULT_IDENTITY.accent,
    shortCode: clean || DEFAULT_IDENTITY.shortCode,
  };
}

export function deriveOrbitalStatus(input: {
  configured: boolean;
  auth: string;
  discovery: string;
  generation: string;
}): OrbitalProviderNode['statusLabel'] {
  if (!input.configured) return 'UNCONFIGURED';
  if (input.auth === 'FAILED' || input.generation === 'FAILED') return 'FAILED';
  if (input.generation === 'DEGRADED' || input.generation === 'RATE_LIMITED') return 'DEGRADED';
  if (input.auth === 'AUTHENTICATED' && input.discovery === 'DISCOVERY_VERIFIED') return 'VERIFIED';
  return 'CONFIGURED';
}

/**
 * Merge static registry entries with live `/api/build/ai/providers` health
 * snapshots and workspace provider state without inventing any entry.
 */
export function buildOrbitalProviders(
  registry: readonly OrbitalRegistryEntry[],
  healthProviders: readonly OrbitalHealthInput[] = [],
  workspaceProviders: readonly OrbitalWorkspaceProvider[] = [],
): OrbitalProviderNode[] {
  const healthMap = new Map(healthProviders.map((item) => [item.providerId, item]));
  const workspaceMap = new Map(workspaceProviders.map((item) => [item.id, item]));

  const seen = new Set<string>();
  const orderedIds: OrbitalRegistryEntry[] = [];

  for (const item of registry) {
    if (!seen.has(item.providerId)) {
      seen.add(item.providerId);
      orderedIds.push(item);
    }
  }
  for (const item of healthProviders) {
    if (!seen.has(item.providerId)) {
      seen.add(item.providerId);
      orderedIds.push({
        providerId: item.providerId,
        displayName: item.displayName ?? item.providerId,
        transport: item.transport ?? 'Adapter',
      });
    }
  }

  const nodes = orderedIds.map((entry) => {
    const health = healthMap.get(entry.providerId);
    const workspace = workspaceMap.get(entry.providerId);
    const configured = Boolean(health?.configured ?? workspace?.configured ?? false);
    const auth = configured ? (health?.auth ?? 'CONFIGURED_UNTESTED') : 'UNCONFIGURED';
    const discovery = configured ? (health?.discovery ?? 'CONFIGURED_UNTESTED') : 'UNCONFIGURED';
    const generation = configured ? (health?.generation ?? 'CONFIGURED_UNTESTED') : 'UNCONFIGURED';
    const streaming = configured ? (health?.streaming ?? 'CONFIGURED_UNTESTED') : 'UNCONFIGURED';
    const workspaceModels = workspace?.models ?? health?.models ?? [];
    const modelCount = typeof health?.modelCount === 'number'
      ? health.modelCount
      : workspaceModels.length > 0
        ? workspaceModels.length
        : null;
    const identity = providerIdentity(entry.providerId, health?.displayName ?? entry.displayName);

    return {
      providerId: entry.providerId,
      displayName: health?.displayName ?? workspace?.displayName ?? entry.displayName,
      transport: health?.transport ?? entry.transport,
      configured,
      auth,
      discovery,
      generation,
      streaming,
      modelCount,
      latencyMs: typeof health?.latencyMs === 'number' ? health.latencyMs : null,
      sampleModelId: workspaceModels[0]?.id ?? null,
      accent: identity.accent,
      shortCode: identity.shortCode,
      statusLabel: deriveOrbitalStatus({ configured, auth, discovery, generation }),
    } satisfies OrbitalProviderNode;
  });

  // Configured providers appear first while preserving registry order within each group.
  return [
    ...nodes.filter((node) => node.configured),
    ...nodes.filter((node) => !node.configured),
  ];
}

/**
 * Compute evenly spaced elliptical ring positions around `(50%, 50%)` / `(500, 260)`.
 */
export function computeOrbitalGeometry(index: number, total: number): OrbitalNodeGeometry {
  const safeTotal = Math.max(1, total);
  const angleDeg = -90 + (index * 360) / safeTotal;
  const rad = (angleDeg * Math.PI) / 180;
  const rxPct = 39;
  const ryPct = 37;
  const xPct = 50 + Math.cos(rad) * rxPct;
  const yPct = 50 + Math.sin(rad) * ryPct;
  return {
    xPct,
    yPct,
    svgX: xPct * 10,
    svgY: yPct * 5.2,
    angleDeg,
  };
}
