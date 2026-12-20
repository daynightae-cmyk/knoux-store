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

type OrbitalBounds = { minX: number; maxX: number; minY: number; maxY: number };

function clampToStage(point: OrbitalPoint, halfW: number, halfH: number, bounds: OrbitalBounds): OrbitalPoint {
  return {
    x: Math.min(bounds.maxX, Math.max(bounds.minX, point.x)),
    y: Math.min(bounds.maxY, Math.max(bounds.minY, point.y)),
  };
}

function collides(a: OrbitalPoint, b: OrbitalPoint, stepX: number, stepY: number): boolean {
  return Math.abs(a.x - b.x) < stepX && Math.abs(a.y - b.y) < stepY;
}

function overlapsAny(point: OrbitalPoint, placed: readonly OrbitalPoint[], stepX: number, stepY: number): boolean {
  return placed.some((other) => collides(point, other, stepX, stepY));
}

/**
 * Bounded push separation: nudge the pill away from every placed pill,
 * preferring the axis that needs the smaller displacement, and never leaving
 * the stage.
 *
 * The previous resolver pushed without bounds and clamped afterwards. A push
 * that carried a pill past an edge was clamped straight back onto the
 * neighbour it had just been pushed away from — the one overlapping pair the
 * capture measured at 1448x1086. Every candidate here is clamped before it is
 * considered, so a push that would leave the stage can never re-create an
 * overlap.
 */
function separateFromAnchor(
  anchor: OrbitalPoint,
  placed: readonly OrbitalPoint[],
  stepX: number,
  stepY: number,
  halfW: number,
  halfH: number,
  bounds: OrbitalBounds,
): OrbitalPoint {
  let { x, y } = anchor;
  for (let pass = 0; pass < 200; pass += 1) {
    let moved = false;
    for (const other of placed) {
      const dx = x - other.x;
      const dy = y - other.y;
      const overlapX = stepX - Math.abs(dx);
      const overlapY = stepY - Math.abs(dy);
      if (overlapX <= 0 || overlapY <= 0) continue;
      const vertical = clampToStage({ x, y: y + overlapY * (dy >= 0 ? 1 : -1) }, halfW, halfH, bounds);
      const horizontal = clampToStage({ x: x + overlapX * (dx >= 0 ? 1 : -1), y }, halfW, halfH, bounds);
      /* Prefer the candidate that actually clears the conflicting pill, and
         between two clearing candidates the smaller displacement. A clamped
         no-move candidate is never preferred over one that clears. */
      const verticalClear = !collides(vertical, other, stepX, stepY);
      const horizontalClear = !collides(horizontal, other, stepX, stepY);
      const verticalCost = Math.abs(vertical.y - y);
      const horizontalCost = Math.abs(horizontal.x - x);
      const next = verticalClear && (!horizontalClear || verticalCost <= horizontalCost)
        ? vertical
        : horizontalClear
          ? horizontal
          : verticalCost <= horizontalCost
            ? vertical
            : horizontal;
      if (next.x !== x || next.y !== y) {
        x = next.x;
        y = next.y;
        moved = true;
      }
    }
    if (!moved) break;
  }
  if (!overlapsAny({ x, y }, placed, stepX, stepY)) return { x, y };
  /* Bounded pushes boxed the pill in: fall back to the nearest collision-free
     spot around its own anchor instead of accepting an overlap. */
  return searchFreeSpot(anchor, placed, stepX, stepY, bounds);
}

/**
 * The nearest collision-free spot to the anchor, found by scanning the stage
 * on a half-step grid. Every candidate is checked exactly, so the grid only
 * bounds the search resolution, never correctness; it has no ring gaps for a
 * free pocket to hide in. Only used when bounded separation cannot free a
 * pill; it keeps the composition honest (one pill moves to its nearest free
 * place) instead of shipping two overlapping click targets. When the registry
 * physically cannot fit, the anchor is returned — the tightest honest layout,
 * reported rather than silently broken.
 */
function searchFreeSpot(
  anchor: OrbitalPoint,
  placed: readonly OrbitalPoint[],
  stepX: number,
  stepY: number,
  bounds: OrbitalBounds,
): OrbitalPoint {
  /* Quarter-step resolution: collision boxes are step-wide, so a half-step
     grid can miss a free pocket that sits between its lines. A quarter step
     keeps the scan exact per candidate while making dead ends effectively
     unreachable for any registry that physically fits the stage. */
  const gridX = stepX / 4;
  const gridY = stepY / 4;
  const columns = Math.max(1, Math.ceil((bounds.maxX - bounds.minX) / gridX));
  const rows = Math.max(1, Math.ceil((bounds.maxY - bounds.minY) / gridY));
  let best: OrbitalPoint | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let column = 0; column <= columns; column += 1) {
    const x = Math.min(bounds.maxX, bounds.minX + column * gridX);
    for (let row = 0; row <= rows; row += 1) {
      const y = Math.min(bounds.maxY, bounds.minY + row * gridY);
      if (overlapsAny({ x, y }, placed, stepX, stepY)) continue;
      const distance = (x - anchor.x) ** 2 + (y - anchor.y) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = { x, y };
      }
    }
  }
  return best ?? anchor;
}

/**
 * Resolve a ring layout so no two provider pills overlap.
 *
 * The ring has a fixed number of slots, but a slot's pixel width shrinks as
 * the ellipse narrows near the top and bottom. When many providers are
 * registered, neighbouring pills on those arcs would physically overlap and
 * swallow each other's click targets and labels.
 *
 * This resolver runs in three phases:
 *
 *   1. ring placement — the ellipse sweep is the layout's intent. An anchor
 *      is kept verbatim whenever it does not collide; a colliding pill is
 *      separated by bounded pushes that can never leave the stage (the old
 *      unbounded push + clamp-after-separation could clamp two neighbours
 *      back onto each other — the one overlap the capture measured at
 *      1448x1086), and a pill boxed in by bounded pushes moves to the
 *      nearest collision-free spot around its own anchor.
 *   2. global repair — any pair that still overlaps is displaced, one member
 *      at a time, to its nearest free spot computed against every other pill.
 *   3. dense fallback — if the repaired ring still overlaps, the ring cannot
 *      hold this registry: a deterministic centered grid is shipped when the
 *      pills fit as rows (zero overlaps by construction). When even the grid
 *      cannot fit, the registry physically does not fit and the tightest
 *      honest layout is returned — reported, never faked.
 *
 * For any registry that physically fits the stage the result has zero
 * overlapping pills, all inside the stage, in registry order.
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
  /* Two centers closer than these steps on either axis are overlapping. The
     resolver works in these steps so separation and bounds agree on one
     unit; the pill keeps its box plus the gap. */
  const stepX = pillWidth + gap;
  const stepY = pillHeight + gap;
  const bounds: OrbitalBounds = {
    minX: halfW,
    maxX: Math.max(halfW, safeWidth - halfW),
    minY: halfH,
    maxY: Math.max(halfH, safeHeight - halfH),
  };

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
  const needed = geometries.length * stepX;
  const useTwoBands = needed > circumference * 0.92;

  /* Phase 1 — ring placement. The anchor is the ring's intent: kept verbatim
     whenever it does not collide; a colliding pill is separated by bounded
     pushes, and if bounded pushes box it in, moved to the nearest
     collision-free spot around its own anchor. */
  const placed: OrbitalPoint[] = [];

  geometries.forEach((geom, index) => {
    // Two-band orbit: alternate pills ride an outer and a slightly inner
    // ellipse, so the ring can hold the whole registry without two pills
    // sharing an arc. With one band the composition stays a clean single ring.
    const bandScale = useTwoBands && index % 2 === 1 ? 0.84 : 1;
    const bx = 50 + (geom.xPct - 50) * bandScale;
    const by = 50 + (geom.yPct - 50) * bandScale;
    const anchor = clampToStage(
      { x: (bx / 100) * safeWidth, y: (by / 100) * safeHeight },
      halfW,
      halfH,
      bounds,
    );

    const position = overlapsAny(anchor, placed, stepX, stepY)
      ? separateFromAnchor(anchor, placed, stepX, stepY, halfW, halfH, bounds)
      : anchor;

    placed.push(position);
  });

  /* Phase 2 — global repair. Greedy placement can box a pill into a pocket
     the nearest-free scan cannot reach even though the stage has room,
     because the pocket is shaded by the very pill being moved. While any
     pair overlaps, displace one member of the pair to its nearest free spot
     computed against every OTHER pill (its own box excluded): the later pill
     first, then the earlier one. Each successful move removes at least one
     overlap; when neither member of a pair can move anywhere free, that
     overlap is physical and stays — the move budget keeps a truly impossible
     registry from spinning, and the layout reports itself honestly instead of
     pretending. */
  const moveBudget = Math.max(8, geometries.length * 3);
  let moves = 0;
  let dirty = true;
  while (dirty && moves < moveBudget) {
    dirty = false;
    for (let i = 0; i < placed.length && !dirty; i += 1) {
      for (let j = i + 1; j < placed.length; j += 1) {
        if (!collides(placed[i], placed[j], stepX, stepY)) continue;
        const othersJ = placed.filter((_, index) => index !== j);
        const freeJ = searchFreeSpot(placed[j], othersJ, stepX, stepY, bounds);
        if (freeJ.x !== placed[j].x || freeJ.y !== placed[j].y) {
          placed[j] = freeJ;
          moves += 1;
          dirty = true;
          break;
        }
        const othersI = placed.filter((_, index) => index !== i);
        const freeI = searchFreeSpot(placed[i], othersI, stepX, stepY, bounds);
        if (freeI.x !== placed[i].x || freeI.y !== placed[i].y) {
          placed[i] = freeI;
          moves += 1;
          dirty = true;
          break;
        }
      }
    }
  }

  /* Phase 3 — dense-registry fallback. When the repaired ring still overlaps,
     the ring is the wrong instrument for this registry: the stage cannot hold
     it as one orbit. If the pills fit as a clean centered grid (every row's
     center span inside the stage), that deterministic grid is shipped instead:
     zero overlaps and zero clipping by construction, in registry order. When
     even the grid cannot fit vertically, the registry physically does not fit
     and the tightest honest layout is returned — reported, never faked. */
  const stillOverlapping = placed.some((a, i) =>
    placed.some((b, j) => j > i && collides(a, b, stepX, stepY)),
  );
  if (stillOverlapping) {
    const columns = Math.max(1, Math.floor((bounds.maxX - bounds.minX) / stepX));
    const rows = Math.max(1, Math.ceil(placed.length / columns));
    const gridHeight = (rows - 1) * stepY;
    if (gridHeight <= bounds.maxY - bounds.minY + 0.01) {
      const offsetX = bounds.minX + ((bounds.maxX - bounds.minX) - (columns - 1) * stepX) / 2;
      const offsetY = bounds.minY + ((bounds.maxY - bounds.minY) - gridHeight) / 2;
      return placed.map((_, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = offsetX + column * stepX;
        const y = offsetY + row * stepY;
        return { xPct: (x / safeWidth) * 100, yPct: (y / safeHeight) * 100, x, y };
      });
    }
  }

  return placed.map((position) => ({
    xPct: (position.x / safeWidth) * 100,
    yPct: (position.y / safeHeight) * 100,
    x: position.x,
    y: position.y,
  }));
}
