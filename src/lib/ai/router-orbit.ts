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
 *
 * The ring is deliberately wide and shallow. A taller ellipse crowds the
 * provider pills into each other at the top and bottom of the orbit, which
 * makes the node labels unreadable and the click targets overlap. A wide
 * sweep keeps every pill on its own stretch of the ring while the nucleus
 * still reads as the centre of the system.
 */
export function computeOrbitalGeometry(index: number, total: number): OrbitalNodeGeometry {
  const safeTotal = Math.max(1, total);
  const angleDeg = -90 + (index * 360) / safeTotal;
  const rad = (angleDeg * Math.PI) / 180;
  const rxPct = 40;
  const ryPct = 33;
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

type OrbitalPoint = { x: number; y: number };

function separateFromPoint(
  point: OrbitalPoint,
  other: OrbitalPoint,
  halfW: number,
  halfH: number,
  gap: number,
  safeHeight: number,
): OrbitalPoint | null {
  const dx = point.x - other.x;
  const dy = point.y - other.y;
  const overlapX = halfW * 2 + gap - Math.abs(dx);
  const overlapY = halfH * 2 + gap - Math.abs(dy);
  if (overlapX <= 0 || overlapY <= 0) return null;

  const nextY = point.y + overlapY * (dy >= 0 ? 1 : -1);
  if (nextY <= safeHeight - halfH && nextY >= halfH) {
    return { x: point.x, y: nextY };
  }
  return { x: point.x + overlapX * (dx >= 0 ? 1 : -1), y: point.y };
}

function separateFromPlaced(
  start: OrbitalPoint,
  placed: readonly OrbitalPoint[],
  halfW: number,
  halfH: number,
  gap: number,
  safeHeight: number,
): OrbitalPoint {
  let { x, y } = start;
  for (let pass = 0; pass < 200; pass += 1) {
    let moved = false;
    for (const other of placed) {
      const next = separateFromPoint({ x, y }, other, halfW, halfH, gap, safeHeight);
      if (!next) continue;
      x = next.x;
      y = next.y;
      moved = true;
    }
    if (!moved) break;
  }
  return { x, y };
}

function collidesWithPlaced(
  point: OrbitalPoint,
  placed: readonly OrbitalPoint[],
  halfW: number,
  halfH: number,
  gap: number,
): boolean {
  const needX = halfW * 2 + gap;
  const needY = halfH * 2 + gap;
  return placed.some(
    (other) => Math.abs(point.x - other.x) < needX && Math.abs(point.y - other.y) < needY,
  );
}

/**
 * Find the nearest collision-free slot to `start` inside the stage.
 *
 * `separateFromPlaced` nudges one pill at a time and can cycle between two
 * crowded neighbours, or have its final push clamped back into a neighbour at
 * the stage edge. This bounded spiral over a 4px grid is the fallback: it
 * preserves the pill's local region as closely as possible while guaranteeing
 * the no-overlap contract whenever the stage can hold the registry.
 */
function findFreeSpot(
  start: OrbitalPoint,
  placed: readonly OrbitalPoint[],
  halfW: number,
  halfH: number,
  gap: number,
  safeWidth: number,
  safeHeight: number,
): OrbitalPoint {
  const minX = halfW;
  const maxX = safeWidth - halfW;
  const minY = halfH;
  const maxY = safeHeight - halfH;
  if (minX > maxX || minY > maxY) return start;
  const clamped = {
    x: Math.min(maxX, Math.max(minX, start.x)),
    y: Math.min(maxY, Math.max(minY, start.y)),
  };
  if (!collidesWithPlaced(clamped, placed, halfW, halfH, gap)) return clamped;

  const step = 4;
  const maxRing = Math.ceil(
    Math.hypot(
      Math.max(clamped.x - minX, maxX - clamped.x),
      Math.max(clamped.y - minY, maxY - clamped.y),
    ) / step,
  );
  for (let ring = 1; ring <= maxRing; ring += 1) {
    const offsets: OrbitalPoint[] = [];
    for (let ix = -ring; ix <= ring; ix += 1) {
      for (const iy of [-ring, ring]) {
        if (Math.max(Math.abs(ix), Math.abs(iy)) === ring) {
          offsets.push({ x: ix * step, y: iy * step });
        }
      }
    }
    for (let iy = -ring + 1; iy <= ring - 1; iy += 1) {
      for (const ix of [-ring, ring]) offsets.push({ x: ix * step, y: iy * step });
    }
    offsets.sort((a, b) => a.x * a.x + a.y * a.y - (b.x * b.x + b.y * b.y));
    for (const offset of offsets) {
      const candidate = { x: clamped.x + offset.x, y: clamped.y + offset.y };
      if (candidate.x < minX || candidate.x > maxX || candidate.y < minY || candidate.y > maxY) {
        continue;
      }
      if (!collidesWithPlaced(candidate, placed, halfW, halfH, gap)) return candidate;
    }
  }
  return clamped;
}

/**
 * Resolve a ring layout so no two provider pills overlap.
 *
 * The ring has a fixed number of slots, but a slot's pixel width shrinks as
 * the ellipse narrows near the top and bottom. When many providers are
 * registered, neighbouring pills on those arcs would physically overlap and
 * swallow each other's click targets and labels.
 *
 * This resolver keeps the ellipse sweep as the layout's intent, then nudges
 * each pill along the ring's local tangent until it clears the pills already
 * placed. The nudge is bounded so the composition still reads as one orbit;
 * when a full sweep cannot fit, the caller receives the tightest honest
 * layout rather than a silently broken one.
 *
 * `pillWidth`/`pillHeight` are the rendered size of one node in pixels and
 * `stageWidth`/`stageHeight` are the ring's own pixel box.
 */
export function resolveOrbitalLayout(
  geometries: readonly OrbitalNodeGeometry[],
  options: {
    stageWidth: number;
    stageHeight: number;
    pillWidth: number;
    pillHeight: number;
  },
): Array<{ xPct: number; yPct: number; x: number; y: number }> {
  const { stageWidth, stageHeight, pillWidth, pillHeight } = options;
  const safeWidth = Math.max(1, stageWidth);
  const safeHeight = Math.max(1, stageHeight);
  const halfW = pillWidth / 2;
  const halfH = pillHeight / 2;
  const gap = 6;

  /*
   * Whether the registry fits on one arc.
   *
   * A single ellipse carries roughly its own circumference in pill width. When
   * the registered providers need more than that, two pills from opposite ends
   * of the sweep end up sharing a stretch of the ring. The estimate below is
   * deliberately generous (it uses the average of the two radii), so a
   * borderline registry stays on one honest orbit rather than being split for
   * no reason.
   */
  const avgRadius = (0.4 * safeWidth + 0.33 * safeHeight) / 2;
  const circumference = 2 * Math.PI * avgRadius;
  const needed = geometries.length * (pillWidth + gap);
  const useTwoBands = needed > circumference * 0.92;

  const placed: Array<{ x: number; y: number }> = [];
  const result: Array<{ xPct: number; yPct: number; x: number; y: number }> = [];

  geometries.forEach((geom, index) => {
    // Two-band orbit: alternate pills ride an outer and a slightly inner
    // ellipse, so the ring can hold the whole registry without two pills
    // sharing an arc. With one band the composition stays a clean single ring.
    const bandScale = useTwoBands && index % 2 === 1 ? 0.84 : 1;
    const bx = 50 + (geom.xPct - 50) * bandScale;
    const by = 50 + (geom.yPct - 50) * bandScale;
    const position = separateFromPlaced(
      { x: (bx / 100) * safeWidth, y: (by / 100) * safeHeight },
      placed,
      halfW,
      halfH,
      gap,
      safeHeight,
    );
    let { x, y } = position;

    // Keep the pill inside the stage so no node is clipped by the ring.
    y = Math.min(safeHeight - halfH, Math.max(halfH, y));
    x = Math.min(safeWidth - halfW, Math.max(halfW, x));

    // Pairwise nudges can cycle and stop on a still-overlapping point, or get
    // clamped back into a neighbour at the edge. Fall back to the nearest free
    // slot so the no-overlap contract holds whenever the stage has room.
    if (collidesWithPlaced({ x, y }, placed, halfW, halfH, gap)) {
      const free = findFreeSpot({ x, y }, placed, halfW, halfH, gap, safeWidth, safeHeight);
      x = free.x;
      y = free.y;
    }

    placed.push({ x, y });
    result.push({
      xPct: (x / safeWidth) * 100,
      yPct: (y / safeHeight) * 100,
      x,
      y,
    });
  });

  return result;
}
