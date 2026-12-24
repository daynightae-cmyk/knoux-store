"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { cueAtmosphere } from "../dev/living-atmosphere";
import { providerMark } from "../providers/provider-marks";
import { useBuildWorkspace } from "../workspace/KnouxBuildWorkspace";
import { useBuildSession } from "../workspace/BuildSession";
import { AiCenterPage } from "./AiCenterLayout";
import {
  buildOrbitalProviders,
  type OrbitalHealthInput,
  type OrbitalProviderNode,
  type OrbitalRegistryEntry,
} from "@/lib/ai/router-orbit";
import styles from "./router-workspace.module.css";

type RouterDecision = {
  taskClass: string;
  mode: "auto" | "manual";
  selected: { providerId: string; modelId: string; displayName: string } | null;
  candidates: {
    providerId: string;
    modelId: string;
    displayName: string;
    score: number;
    accepted: boolean;
    rejectionReason: string | null;
  }[];
  fallbackChain: { providerId: string; modelId: string; displayName: string }[];
  estimatedCost: { amount: number | null; basis: string } | null;
  health: Record<string, string>;
  contextFit: string;
  reasons: string[];
  status: "resolved" | "unavailable";
  blocker: string | null;
};

const TASK_CLASSES = [
  "general",
  "fast-edit",
  "architecture",
  "debugging",
  "vision",
  "refactor",
  "long-context",
  "test-repair",
  "search",
];

/* ------------------------------------------------------------------ *
 * Orbital solver.
 *
 * The ring is a measurement, not a picture: the pill sizes come from the
 * real rendered buttons, the stage size comes from the real panel, and the
 * nucleus size comes from the container-query token the stylesheet
 * resolves. Relaxation runs pairwise (Gauss-Seidel) against those measured
 * boxes, then the result is re-validated against the actual rules the QA
 * audit enforces (no pill overlap, no nucleus hit, nothing outside the
 * stage). Only a solution that passes is applied; anything less falls back
 * to the constellation grid, which is collision-free by construction.
 * ------------------------------------------------------------------ */
type OrbitPoint = { x: number; y: number };
type OrbitSize = { w: number; h: number };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function tryOrbitSolution(
  stage: OrbitSize,
  nucleus: OrbitSize,
  nodes: readonly OrbitSize[],
  gap: number,
  seed: number,
): OrbitPoint[] | null {
  const count = nodes.length;
  const width = stage.w;
  const height = stage.h;
  const cx = width / 2;
  const cy = height / 2;
  const nucleusW = nucleus.w;
  const nucleusH = nucleus.h;

  const xmin = nodes.map((node) => node.w / 2 + 1);
  const xmax = nodes.map((node) => width - node.w / 2 - 1);
  const ymin = nodes.map((node) => node.h / 2 + 1);
  const ymax = nodes.map((node) => height - node.h / 2 - 1);
  for (let i = 0; i < count; i++) {
    if (xmax[i] < xmin[i] || ymax[i] < ymin[i]) return null;
  }

  const widestNode = Math.max(...nodes.map((node) => node.w));
  const tallestNode = Math.max(...nodes.map((node) => node.h));
  const rx = Math.max(1, (width - widestNode) / 2 - 1);
  const ry = Math.max(1, (height - tallestNode) / 2 - 1);
  const clampPoint = (point: OrbitPoint, index: number) => {
    point.x = clamp(point.x, xmin[index], xmax[index]);
    point.y = clamp(point.y, ymin[index], ymax[index]);
  };

  /* Seed, then let relaxation push the neighbours apart instead of
     trusting the seed. Four seeds are tried because the registry's pill
     widths change with real provider names: the shelf packing places the
     widest pills first into rows that split around the nucleus (the only
     constructive layout that fits wide pills in a short stage), banded
     ellipses read as the reference ring, the inverted band covers the
     opposite packing, and the phyllotaxis spiral fills what is left. */
  const points: OrbitPoint[] = [];
  if (seed === 3) {
    const maxH = Math.max(...nodes.map((node) => node.h));
    /* The shelf is placed with gap+2 of breathing room so a ±1px organic
       jitter can never eat the validated clearance that follows it. */
    const shelfGap = gap + 2;
    const rowStep = maxH + shelfGap;
    const nucleusLeft = cx - nucleusW / 2 - shelfGap;
    const nucleusRight = cx + nucleusW / 2 + shelfGap;
    const nucleusTop = cy - nucleusH / 2 - shelfGap;
    const nucleusBottom = cy + nucleusH / 2 + shelfGap;
    const order = nodes
      .map((node, index) => index)
      .sort((a, b) => nodes[b].w - nodes[a].w);
    const unassigned = new Set(order);
    let shelfY = maxH / 2 + 1;
    let guard = 0;
    while (unassigned.size > 0 && guard < 48 && shelfY + maxH / 2 <= height + 1) {
      guard += 1;
      const rowTop = shelfY - maxH / 2;
      const rowBottom = shelfY + maxH / 2;
      const hitsNucleus = rowBottom > nucleusTop && rowTop < nucleusBottom;
      const segments: Array<[number, number]> = hitsNucleus
        ? [
            [1, nucleusLeft],
            [nucleusRight, width - 1],
          ]
        : [[1, width - 1]];
      for (const [segmentLeft, segmentRight] of segments) {
        let cursor = segmentLeft;
        for (const index of order) {
          if (!unassigned.has(index)) continue;
          const pillW = nodes[index].w;
          if (cursor + pillW <= segmentRight) {
            points[index] = {
              x: cursor + pillW / 2 + ((index * 29) % 3) - 1,
              y: shelfY + ((index * 17) % 3) - 1,
            };
            unassigned.delete(index);
            cursor += pillW + shelfGap;
          }
        }
      }
      shelfY += rowStep;
    }
    for (const index of unassigned) {
      points[index] = { x: cx, y: cy };
    }
    for (let i = 0; i < count; i++) clampPoint(points[i], i);
  }
  const step = 360 / count;
  for (let i = 0; i < count && seed !== 3; i++) {
    let point: OrbitPoint;
    if (seed === 1) {
      const golden = 2.399963;
      const radius = Math.sqrt((i + 0.5) / count);
      const angle = i * golden - Math.PI / 2;
      point = {
        x: cx + Math.cos(angle) * rx * radius,
        y: cy + Math.sin(angle) * ry * radius,
      };
    } else {
      const phase = seed === 2 ? step / 2 : 0;
      const angle = ((-90 + phase + i * step) * Math.PI) / 180;
      const band = (i % 2 === 1) !== (seed === 2) ? 0.7 : 1;
      point = {
        x: cx + Math.cos(angle) * rx * band,
        y: cy + Math.sin(angle) * ry * band,
      };
    }
    clampPoint(point, i);
    points.push(point);
  }

  const separate = (i: number, j: number) => {
    const a = points[i];
    const b = points[j];
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const overlapX = (nodes[i].w + nodes[j].w) / 2 + gap - Math.abs(dx);
    const overlapY = (nodes[i].h + nodes[j].h) / 2 + gap - Math.abs(dy);
    if (overlapX <= 0 || overlapY <= 0) return false;
    /* Separate on the cheaper axis unless the other one is clearly cheaper;
       that keeps pills from all sliding onto one line. */
    const pushAlongY = overlapY <= overlapX * 1.35;
    if (pushAlongY) {
      const push = overlapY / 2 + 0.01;
      const direction = dy >= 0 ? 1 : -1;
      a.y += push * direction;
      b.y -= push * direction;
    } else {
      const push = overlapX / 2 + 0.01;
      const direction = dx >= 0 ? 1 : -1;
      a.x += push * direction;
      b.x -= push * direction;
    }
    clampPoint(a, i);
    clampPoint(b, j);
    return true;
  };

  const pushFromNucleus = (i: number) => {
    const point = points[i];
    const dx = point.x - cx;
    const dy = point.y - cy;
    const overlapX = (nodes[i].w + nucleusW) / 2 + gap - Math.abs(dx);
    const overlapY = (nodes[i].h + nucleusH) / 2 + gap - Math.abs(dy);
    /* Rectangles only collide when BOTH axes overlap. A pill beside the
       nucleus (horizontally clear, vertically aligned) must not move:
       the previous branch teleported exactly those pills along Y into
       their row neighbours and destroyed every seed it touched. */
    if (overlapX <= 0 || overlapY <= 0) return false;
    if (overlapY <= overlapX) {
      const direction = dy >= 0 ? 1 : -1;
      point.y = cy + direction * ((nodes[i].h + nucleusH) / 2 + gap + 0.5);
    } else {
      const direction = dx >= 0 ? 1 : -1;
      point.x = cx + direction * ((nodes[i].w + nucleusW) / 2 + gap + 0.5);
    }
    if (point.x < xmin[i] || point.x > xmax[i] || point.y < ymin[i] || point.y > ymax[i]) {
      clampPoint(point, i);
      const afterX = point.x - cx;
      const afterY = point.y - cy;
      if (
        Math.abs(afterX) < (nodes[i].w + nucleusW) / 2 + gap &&
        Math.abs(afterY) < (nodes[i].h + nucleusH) / 2 + gap
      ) {
        point.x = clamp(
          cx + (afterX >= 0 ? 1 : -1) * ((nodes[i].w + nucleusW) / 2 + gap + 1),
          xmin[i],
          xmax[i],
        );
        point.y = clamp(
          cy + (afterY >= 0 ? 1 : -1) * ((nodes[i].h + nucleusH) / 2 + gap + 1),
          ymin[i],
          ymax[i],
        );
      }
    }
    return true;
  };

  for (let iteration = 0; iteration < 800; iteration++) {
    let moved = 0;
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        if (separate(i, j)) moved += 1;
      }
      if (pushFromNucleus(i)) moved += 1;
    }
    if (!moved) break;
  }

  /* Validate against the audit's own rules, with 1px pill clearance and 0.5px
     nucleus clearance so sub-pixel rounding can never read as a collision. */
  let overlaps = 0;
  let nucleusHits = 0;
  let outside = 0;
  for (let i = 0; i < count; i++) {
    const a = points[i];
    if (
      a.x - nodes[i].w / 2 < -0.01 ||
      a.x + nodes[i].w / 2 > width + 0.01 ||
      a.y - nodes[i].h / 2 < -0.01 ||
      a.y + nodes[i].h / 2 > height + 0.01
    ) {
      outside += 1;
    }
    if (
      Math.abs(a.x - cx) < (nodes[i].w + nucleusW) / 2 - 0.5 &&
      Math.abs(a.y - cy) < (nodes[i].h + nucleusH) / 2 - 0.5
    ) {
      nucleusHits += 1;
    }
    for (let j = i + 1; j < count; j++) {
      const b = points[j];
      const gapX = Math.abs(a.x - b.x) - (nodes[i].w + nodes[j].w) / 2;
      const gapY = Math.abs(a.y - b.y) - (nodes[i].h + nodes[j].h) / 2;
      if (gapX < -0.01 && gapY < -0.01) overlaps += 1;
    }
  }
  return overlaps === 0 && nucleusHits === 0 && outside === 0 ? points : null;
}

function solveOrbitLayout(
  stage: OrbitSize,
  nucleus: OrbitSize,
  nodes: readonly OrbitSize[],
): OrbitPoint[] | null {
  if (stage.w < 780 || stage.h < 160 || nodes.length === 0) return null;
  for (const gap of [5, 3]) {
    for (const seed of [3, 0, 1, 2]) {
      const solution = tryOrbitSolution(stage, nucleus, nodes, gap, seed);
      if (solution) return solution;
    }
  }
  return null;
}

function ProviderNodeMark({ node }: Readonly<{ node: OrbitalProviderNode }>) {
  const mark = providerMark(node.providerId);
  if (mark) {
    return (
      <span className={styles.nodeMark} data-mark={mark} aria-hidden="true">
        <Image src={`/providers/${mark}.svg`} alt="" width={20} height={20} loading="eager" />
      </span>
    );
  }
  return (
    <span className={styles.nodeMark} aria-hidden="true">
      {node.shortCode}
    </span>
  );
}

export function AiRouterPage({
  initialProviders = [],
}: Readonly<{
  initialProviders?: readonly OrbitalRegistryEntry[];
}> = {}) {
  const { state } = useBuildWorkspace();
  const session = useBuildSession();
  const canReadProviders = session.authenticated || session.canRead;
  const [prompt, setPrompt] = useState("");
  const [taskClass, setTaskClass] = useState("general");
  const [mode, setMode] = useState<"auto" | "manual">("auto");
  const [visionReq, setVisionReq] = useState(false);
  const [toolsReq, setToolsReq] = useState(false);
  const [structuredReq, setStructuredReq] = useState(false);
  const [noFallback, setNoFallback] = useState(false);
  const [manualProvider, setManualProvider] = useState("");
  const [manualModel, setManualModel] = useState("");
  const [decision, setDecision] = useState<RouterDecision | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveHealth, setLiveHealth] = useState<OrbitalHealthInput[]>([]);
  const [authRequired, setAuthRequired] = useState(!canReadProviders);
  const [providerReadError, setProviderReadError] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string>("");
  /* The mobile decision sheet is opt-in: the compact brief summary stays in
     flow so the ring, the form and the ROUTE action never get covered on a
     phone. The full decision only expands when the visitor asks for it. */
  const [sheetOpen, setSheetOpen] = useState(false);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nucleusRef = useRef<HTMLDivElement | null>(null);
  const [orbit, setOrbit] = useState<{ points: OrbitPoint[]; width: number; height: number } | null>(null);

  const loadProviders = useCallback(async (signal?: AbortSignal) => {
    if (!canReadProviders) {
      // The session already proved the guard refuses anonymous reads.
      setAuthRequired(true);
      setProviderReadError(null);
      setLiveHealth([]);
      return;
    }
    try {
      const response = await fetch("/api/build/ai/providers", { cache: "no-store", signal });
      if (response.status === 401 || response.status === 403) {
        setAuthRequired(true);
        setProviderReadError(null);
        /* A sign-out must not keep showing the previous session's measured
           health as if it were still read: fall back to registry defaults. */
        setLiveHealth([]);
        return;
      }
      if (!response.ok) {
        setProviderReadError("Live provider health could not be read. Showing registry defaults.");
        return;
      }
      const payload = (await response.json()) as { providers?: OrbitalHealthInput[] };
      if (Array.isArray(payload.providers)) {
        setAuthRequired(false);
        setProviderReadError(null);
        setLiveHealth(payload.providers);
      }
    } catch (cause) {
      if (cause instanceof Error && cause.name === "AbortError") return;
      setProviderReadError("Live provider health is temporarily unreachable.");
    }
  }, [canReadProviders]);

  useEffect(() => {
    const controller = new AbortController();
    const refresh = () => {
      void loadProviders();
    };
    /*
     * Read health on mount, and again whenever provider profiles change.
     *
     * The read crosses a `fetch`, so nothing is set during this effect pass —
     * but the lint rule cannot see through the await and reads the call as a
     * synchronous setState. Starting it from its own async frame states the
     * actual shape, and matches how the other workspace fetchers mount.
     * loadProviders itself skips the request when the session says the guard
     * would refuse anonymous reads.
     */
    void (async () => {
      await loadProviders(controller.signal);
    })();
    window.addEventListener("knoux-provider-profiles-changed", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("knoux-provider-profiles-changed", refresh);
    };
  }, [loadProviders, canReadProviders]);

  const orbitalProviders = useMemo(
    () => buildOrbitalProviders(initialProviders, liveHealth, state.ai.providers),
    [initialProviders, liveHealth, state.ai.providers],
  );

  const configuredCount = useMemo(
    () => orbitalProviders.filter((provider) => provider.configured).length,
    [orbitalProviders],
  );
  const totalCount = orbitalProviders.length;

  /*
   * The ring's slot count is fixed by the registry, but the pixel size of a
   * provider pill is not: it depends on the provider's own display name. The
   * layout is therefore measured from the rendered DOM (natural pill sizes —
   * the desktop stylesheet keeps `width: max-content`, so the grid fallback
   * and the orbit share one measurement) and resolved against the real stage
   * box. A solution that passes the audit's own collision rules is applied as
   * px coordinates; anything less keeps the constellation grid, which is
   * collision-free by construction and needs no measurement at all.
   */
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const nucleus = nucleusRef.current;
    const nodes = nodeRefs.current.filter((node): node is HTMLButtonElement => Boolean(node));
    if (!stage || !nucleus || nodes.length !== orbitalProviders.length || nodes.length === 0) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const stageBox = stage.getBoundingClientRect();
      const nucleusBox = nucleus.getBoundingClientRect();
      const tokenSize = parseFloat(getComputedStyle(stage).getPropertyValue("--nucleus-size")) || 0;
      if (!stageBox.width || !stageBox.height) return;

      /* Below the desktop orbit width the constellation grid is the design
         ("list/stack alternative"): never try to relax in a phone-sized box.
         The container width is checked too, because the <=859px container
         tier is a grid design even where the stage alone clears 780px. */
      if (stageBox.width < 780 || stageBox.height < 160 || (rootRef.current?.clientWidth ?? 0) < 860) {
        setOrbit((previous) => (previous === null ? previous : null));
        return;
      }

      const sizes = nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return { w: box.width, h: box.height };
      });
      const nucleusSize = tokenSize > 0 ? tokenSize : Math.round(nucleusBox.width) || 120;
      const solution = solveOrbitLayout(
        { w: stageBox.width, h: stageBox.height },
        { w: nucleusSize, h: nucleusSize },
        sizes,
      );
      if (!solution) {
        setOrbit((previous) => (previous === null ? previous : null));
        return;
      }
      const next = {
        points: solution,
        width: stageBox.width,
        height: stageBox.height,
      };
      setOrbit((previous) => {
        if (
          previous &&
          previous.width === next.width &&
          previous.height === next.height &&
          previous.points.length === next.points.length &&
          previous.points.every(
            (point, index) =>
              Math.abs(point.x - next.points[index].x) < 0.5 &&
              Math.abs(point.y - next.points[index].y) < 0.5,
          )
        ) {
          return previous;
        }
        return next;
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    observer.observe(nucleus);
    for (const node of nodes) observer.observe(node);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [orbitalProviders]);

  const routedProviderId = decision?.status === "resolved" ? decision.selected?.providerId ?? null : null;
  const activeFocusId = routedProviderId ?? (inspectedId || orbitalProviders[0]?.providerId || "");
  const inspectedProvider =
    orbitalProviders.find((provider) => provider.providerId === activeFocusId) ?? orbitalProviders[0] ?? null;

  /*
   * The hero's availability state is measured, never assumed. It reports what
   * the registry read actually returned: an unreadable health feed, a sign-in
   * boundary, an empty registry, or the number of configured providers. The
   * page never claims the router is "online" merely because it rendered.
   */
  const availability = providerReadError
    ? { tone: "bad" as const, label: "HEALTH UNREADABLE", note: providerReadError }
    : authRequired
      ? {
          tone: "warn" as const,
          label: "SIGN-IN REQUIRED FOR HEALTH",
          note: "Registered providers remain visible. Reading configured credentials requires a signed-in Build account.",
        }
      : totalCount === 0
        ? {
            tone: "warn" as const,
            label: "NO REGISTERED PROVIDERS",
            note: "The canonical adapter registry returned no providers this render.",
          }
        : {
            tone: configuredCount === 0 ? ("warn" as const) : ("ok" as const),
            label: `REGISTRY LOADED · ${configuredCount}/${totalCount} CONFIGURED`,
            note: "A decision resolves which model would serve the request. It is not an inference.",
          };

  const manualOptions = orbitalProviders.filter((provider) => provider.configured);
  const manualModelHint =
    orbitalProviders.find((provider) => provider.providerId === manualProvider)?.sampleModelId ?? null;
  const manualIncomplete = mode === "manual" && (!manualProvider.trim() || !manualModel.trim());
  const outcomeActive = loading || Boolean(decision) || Boolean(error);

  function selectOrbitalNode(node: OrbitalProviderNode) {
    setInspectedId(node.providerId);
    if (mode === "manual") {
      setManualProvider(node.providerId);
      if (node.sampleModelId && !manualModel.trim()) {
        setManualModel(node.sampleModelId);
      }
    }
  }

  function handleOrbitKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) return;
    if (!orbitalProviders.length) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = orbitalProviders.length - 1;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % orbitalProviders.length;
    } else {
      nextIndex = (index - 1 + orbitalProviders.length) % orbitalProviders.length;
    }
    const target = nodeRefs.current[nextIndex];
    target?.focus();
    const nextNode = orbitalProviders[nextIndex];
    if (nextNode) setInspectedId(nextNode.providerId);
  }

  async function runRouter() {
    if (loading) return;
    setLoading(true);
    cueAtmosphere("wake");
    setError(null);
    setDecision(null);
    try {
      const body: Record<string, unknown> = {
        taskClass,
        mode,
        prompt,
        visionRequired: visionReq,
        toolsRequired: toolsReq,
        structuredOutputRequired: structuredReq,
        noFallback,
      };
      if (mode === "manual" && manualProvider && manualModel) {
        body.manualSelection = {
          providerId: manualProvider.trim(),
          modelId: manualModel.trim(),
        };
      }
      const res = await fetch("/api/build/ai/router", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(25_000),
      });
      if (!res.ok) {
        /* Surface the server's own refusal (validation, sign-in boundary)
           instead of replacing every failure with one generic sentence. */
        let serverMessage: string | null = null;
        try {
          const payload = (await res.json()) as { message?: unknown };
          if (typeof payload?.message === "string" && payload.message.trim()) {
            serverMessage = payload.message.trim();
          }
        } catch {
          /* Non-JSON error body: fall through to the generic message. */
        }
        throw new Error(
          res.status === 401 || res.status === 403
            ? "Sign in with Build access to resolve a route."
            : (serverMessage ?? "The router could not evaluate this request."),
        );
      }
      const data: RouterDecision = await res.json();
      if (!Array.isArray(data.candidates) || !Array.isArray(data.reasons) || !Array.isArray(data.fallbackChain)) {
        throw new Error("The router returned an invalid decision.");
      }
      setDecision(data);
      if (data.status === "resolved" && data.selected?.providerId) {
        setInspectedId(data.selected.providerId);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Router failed");
    } finally {
      setLoading(false);
    }
  }

  const orbitPoints = orbit ? orbit.points : null;
  const decisionCostBasis = decision?.estimatedCost
    ? `${decision.estimatedCost.basis}${decision.estimatedCost.amount != null ? ` · ${decision.estimatedCost.amount}` : ""}`
    : "UNKNOWN";
  const healthEvidence = decision
    ? Object.entries(decision.health ?? {}).map(([id, value]) => `${id} ${value}`).join(", ")
    : "";

  return (
    <div
      ref={rootRef}
      className={styles.router}
      data-orbit={orbit ? "orbit" : "grid"}
      data-routing={loading ? "true" : "false"}
      data-outcome={outcomeActive ? "active" : "idle"}
      data-sheet={sheetOpen ? "open" : "closed"}
      data-reduced={state.preferences.motion === "reduced" ? "" : undefined}
    >
      <AiCenterPage
        heading={
          <header className={styles.hero}>
            <span className={styles.heroIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M4 6h5l3 6-3 6H4M9 6h11M9 18h11M15 12h5" />
                <circle cx="20" cy="6" r="1.6" />
                <circle cx="20" cy="18" r="1.6" />
                <circle cx="20" cy="12" r="1.6" />
              </svg>
            </span>
            <div className={styles.heroCopy}>
              <h2>Router v2</h2>
              <p>
                Score-based routing across real registered providers with health, latency, cost, and context-fit
                factors. AUTO explains its decision. MANUAL is never silently overridden.
              </p>
            </div>
            <div className={styles.heroState} role="status">
              <span className={styles.heroPillRow}>
                <span className={styles.statePill} data-tone={availability.tone}>
                  <i aria-hidden="true" />
                  {availability.label}
                </span>
                <svg className={styles.ekg} viewBox="0 0 168 30" preserveAspectRatio="none" aria-hidden="true">
                  <polyline points="0,15 26,15 34,6 42,24 50,15 78,15 86,10 94,20 102,15 140,15 148,8 156,22 168,15" />
                </svg>
              </span>
              <span className={styles.stateNote}>{availability.note}</span>
            </div>
          </header>
        }
      >
        <div className={styles.body}>
          <section className={styles.ringPanel} aria-label="Provider orbital ring" data-orbital-ring>
            <div className={styles.ringHead}>
              <div className={styles.ringTitle}>
                <span className="dev-mini-label">PROVIDER ORBITAL RING</span>
                <h3 className={styles.ringCount}>
                  <bdi dir="ltr">
                    {configuredCount} / {totalCount}
                  </bdi>{" "}
                  configured
                </h3>
              </div>
              <div className={styles.ringSummary} role="status">
                {configuredCount === 0
                  ? authRequired
                    ? "Sign in to inspect configured provider credentials. Registered providers remain visible below."
                    : "No providers configured yet. Connect a provider in Providers to illuminate orbital nodes."
                  : `${configuredCount} active provider slot${configuredCount === 1 ? "" : "s"} illuminated ahead of ${totalCount - configuredCount} unconfigured.`}
                {providerReadError ? ` ${providerReadError}` : ""}
              </div>
            </div>

            <div
              className={styles.orbitalStage}
              ref={stageRef}
              data-mode={orbit ? "orbit" : "grid"}
            >
              {orbit ? (
                <svg
                  className={styles.orbitalSvg}
                  viewBox="0 0 1000 520"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <ellipse className={styles.orbitRingOuter} cx="500" cy="260" rx="470" ry="234" />
                  <ellipse className={styles.orbitRingInner} cx="500" cy="260" rx="300" ry="152" />
                  <ellipse className={styles.orbitPulse} cx="500" cy="260" rx="470" ry="234" pathLength="1000" />
                  {orbitalProviders.map((node, index) => {
                    const point = orbitPoints?.[index];
                    if (!point) return null;
                    const svgX = (point.x / orbit.width) * 1000;
                    const svgY = (point.y / orbit.height) * 520;
                    const selectedNode = routedProviderId === node.providerId || inspectedProvider?.providerId === node.providerId;
                    return (
                      <line
                        key={node.providerId}
                        x1="500"
                        y1="260"
                        x2={svgX}
                        y2={svgY}
                        className={styles.spoke}
                        data-configured={String(node.configured)}
                        data-selected={String(selectedNode)}
                        style={{ stroke: node.configured || selectedNode ? node.accent : undefined }}
                      />
                    );
                  })}
                </svg>
              ) : null}

              <div
                className={styles.nucleus}
                ref={nucleusRef}
                data-orbital-nucleus
                data-mode={mode}
              >
                <span className={styles.nucleusEyebrow}>ROUTER</span>
                <strong className={styles.nucleusMode}>{mode.toUpperCase()}</strong>
                {/*
                  The nucleus is a summary that must fit its circle. The full
                  provider/model identity is printed in the decision panel and
                  the inspector; the orbit composition (which has a large
                  nucleus) carries it too, while the small grid nucleus keeps
                  the ready count instead of overflowing.
                */}
                {orbit && decision?.status === "resolved" && decision.selected ? (
                  <span className={styles.nucleusDetail}>
                    <bdi dir="ltr">
                      {decision.selected.providerId} / {decision.selected.modelId}
                    </bdi>
                  </span>
                ) : (
                  <span className={styles.nucleusDetail}>
                    <bdi dir="ltr">
                      {configuredCount}/{totalCount} ready
                    </bdi>
                  </span>
                )}
              </div>

              <div
                className={styles.orbitNodes}
                role="group"
                aria-label="Registered providers in orbital ring"
              >
                {orbitalProviders.map((node, index) => {
                  const point = orbitPoints?.[index] ?? null;
                  const isInspected = inspectedProvider?.providerId === node.providerId;
                  const isRouted = routedProviderId === node.providerId;
                  const nodeStyle = {
                    "--node-accent": node.accent,
                    ...(point ? { "--orbit-x": `${point.x.toFixed(1)}px`, "--orbit-y": `${point.y.toFixed(1)}px` } : {}),
                  } as CSSProperties;

                  return (
                    <button
                      key={node.providerId}
                      ref={(element) => {
                        nodeRefs.current[index] = element;
                      }}
                      type="button"
                      className={styles.orbitNode}
                      data-provider-node={node.providerId}
                      data-configured={String(node.configured)}
                      data-selected={String(isRouted || isInspected)}
                      data-routed={isRouted ? "true" : undefined}
                      aria-pressed={isInspected}
                      style={nodeStyle}
                      onClick={() => selectOrbitalNode(node)}
                      onKeyDown={(event) => handleOrbitKeyDown(event, index)}
                    >
                      <ProviderNodeMark node={node} />
                      <span className={styles.nodeText}>
                        <span className={styles.nodeName}>{node.displayName}</span>{" "}
                        <span className={styles.nodeState}>
                          {node.configured
                            ? node.modelCount !== null
                              ? `${node.modelCount} models`
                              : node.statusLabel
                            : "Unconfigured"}
                        </span>
                        {/*
                          The button is named by its own text, so what a sighted
                          visitor reads is exactly what a screen reader reads. When
                          the visible line is a model count, the health word is
                          added here rather than replacing the text with a label
                          that no longer contains it.
                        */}
                        {node.configured && node.modelCount !== null ? (
                          <span className={styles.srOnly}>{node.statusLabel.toLowerCase()}</span>
                        ) : null}
                      </span>
                      <span className={styles.nodeBeacon} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            {inspectedProvider ? (
              <div
                className={styles.orbitalInspector}
                data-orbital-inspector
                role="region"
                aria-label="Selected orbital provider"
                aria-live="polite"
              >
                <div className={styles.inspectorIdentity}>
                  <span className={styles.inspectorSwatch} style={{ background: inspectedProvider.accent }} aria-hidden="true" />
                  <div className={styles.inspectorWho}>
                    <strong>{inspectedProvider.displayName}</strong>
                    <span>
                      {inspectedProvider.providerId} · {inspectedProvider.transport}
                    </span>
                  </div>
                </div>
                <dl className={styles.inspectorFacts}>
                  <div>
                    <dt>State</dt>
                    <dd>{inspectedProvider.statusLabel}</dd>
                  </div>
                  <div className={styles.factAuth}>
                    <dt>Auth</dt>
                    <dd>{inspectedProvider.auth}</dd>
                  </div>
                  <div className={styles.factModels}>
                    <dt>Models</dt>
                    <dd>{inspectedProvider.modelCount !== null ? String(inspectedProvider.modelCount) : "NOT MEASURED"}</dd>
                  </div>
                  <div className={styles.factSelected}>
                    <dt>Selected model</dt>
                    <dd>
                      {decision?.status === "resolved" && decision.selected?.providerId === inspectedProvider.providerId
                        ? decision.selected.displayName
                        : inspectedProvider.sampleModelId ??
                          (inspectedProvider.configured ? "Run router or discover models" : "None configured")}
                    </dd>
                  </div>
                </dl>
                <div className={styles.inspectorActions}>
                  {mode === "manual" ? (
                    <button
                      type="button"
                      className={styles.bindButton}
                      onClick={() => {
                        setManualProvider(inspectedProvider.providerId);
                        if (inspectedProvider.sampleModelId) setManualModel(inspectedProvider.sampleModelId);
                      }}
                    >
                      Bind to MANUAL
                    </button>
                  ) : null}
                  <Link href="/build/providers" className={styles.providerLink}>
                    {inspectedProvider.configured ? "Inspect in Providers →" : "Connect in Providers →"}
                  </Link>
                </div>
              </div>
            ) : null}
          </section>

          <div className={styles.bottomRow}>
            <section className={styles.inputPanel} aria-label="Router input">
              <div className={styles.panelHead}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12h4l2.5-6.5L13 17l2.5-5H20" />
                </svg>
                <span>Router Input</span>
              </div>

              <textarea
                className={styles.promptInput}
                placeholder="Enter a prompt to route…"
                aria-label="Routing prompt"
                maxLength={16000}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />

              <div className={styles.controlRow}>
                <label className={styles.selectField}>
                  <span className={styles.controlLabel}>Task class</span>
                  <select
                    className={styles.selectInput}
                    aria-label="Task class"
                    value={taskClass}
                    onChange={(e) => setTaskClass(e.target.value)}
                  >
                    {TASK_CLASSES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <div className={styles.modeGroup}>
                  <span className={styles.controlLabel}>Routing mode</span>
                  <div className={styles.modeTabs} role="tablist" aria-label="Routing mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "auto"}
                      data-active={mode === "auto" ? "true" : undefined}
                      className={styles.modeTab}
                      onClick={() => setMode("auto")}
                    >
                      AUTO
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "manual"}
                      data-active={mode === "manual" ? "true" : undefined}
                      className={styles.modeTab}
                      onClick={() => setMode("manual")}
                    >
                      MANUAL
                    </button>
                  </div>
                </div>
              </div>

              {mode === "manual" ? (
                <div className={styles.manualFields}>
                  <label className={styles.manualField}>
                    <span className={styles.controlLabel}>Provider ID</span>
                    <select
                      className={styles.selectInput}
                      aria-label="Provider ID"
                      value={manualProvider}
                      onChange={(e) => setManualProvider(e.target.value)}
                    >
                      <option value="">Select a configured provider…</option>
                      {(manualOptions.length ? manualOptions : orbitalProviders).map((provider) => (
                        <option key={provider.providerId} value={provider.providerId}>
                          {provider.displayName} — {provider.configured ? provider.statusLabel : "unconfigured"}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={styles.manualField}>
                    <span className={styles.controlLabel}>Model ID</span>
                    <input
                      className={styles.textInput}
                      placeholder={manualModelHint ?? "Exact model id"}
                      aria-label="Model ID"
                      list="router-manual-models"
                      value={manualModel}
                      onChange={(e) => setManualModel(e.target.value)}
                    />
                    <datalist id="router-manual-models">
                      {manualModelHint ? <option value={manualModelHint} /> : null}
                    </datalist>
                  </label>
                </div>
              ) : null}

              <div className={styles.inputFoot}>
                <div className={styles.checkRow}>
                  <label className={styles.check}>
                    <input type="checkbox" checked={visionReq} onChange={(e) => setVisionReq(e.target.checked)} />
                    <span>Vision required</span>
                  </label>
                  <label className={styles.check}>
                    <input type="checkbox" checked={toolsReq} onChange={(e) => setToolsReq(e.target.checked)} />
                    <span>Tools required</span>
                  </label>
                  <label className={styles.check}>
                    <input
                      type="checkbox"
                      checked={structuredReq}
                      onChange={(e) => setStructuredReq(e.target.checked)}
                    />
                    <span>Structured output</span>
                  </label>
                  <label className={styles.check}>
                    <input type="checkbox" checked={noFallback} onChange={(e) => setNoFallback(e.target.checked)} />
                    <span>No fallback</span>
                  </label>
                </div>

                <div className={styles.actionRow}>
                  <button
                    type="button"
                    className={styles.goldAction}
                    data-primary-cta
                    disabled={loading || manualIncomplete}
                    onClick={() => void runRouter()}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 12 20 4l-7 16-2.5-6z" />
                    </svg>
                    {loading ? "ROUTING…" : "ROUTE"}
                  </button>
                  <span className={styles.sendNote} role={manualIncomplete ? "status" : undefined}>
                    {manualIncomplete
                      ? "MANUAL requires an exact provider and model. The router will not substitute another provider or model."
                      : mode === "manual"
                        ? "MANUAL is honoured exactly. No provider or model is substituted."
                        : "AUTO scores the real eligible candidates and explains the result."}
                  </span>
                </div>
              </div>
            </section>

            <section className={styles.outcomePanel} aria-label="Route outcome" aria-busy={loading}>
              <div className={styles.outcomeHead}>
                <span className={styles.outcomeTitle}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2 12h4l2-6 3 12 3-9 2 3h6" />
                  </svg>
                  Routing Decision
                </span>
                <button type="button" className={styles.sheetClose} onClick={() => setSheetOpen(false)}>
                  Close
                </button>
              </div>

              <div
                className={styles.outcomeScroll}
                tabIndex={0}
                role="region"
                aria-label="Routing decision details"
                data-audit-allow-clip="Routing decision details are bounded by the panel; scrollable by design"
              >
                {error ? (
                  <div className={styles.outcomeError}>
                    <span className="dev-tag" data-tone="bad">
                      ROUTE FAILED
                    </span>
                    <p role="alert">{error}</p>
                  </div>
                ) : decision?.status === "resolved" && decision.selected ? (
                  <>
                    <div className={styles.selectedStrip}>
                      <span className="dev-tag" data-tone="ok">
                        SELECTED
                      </span>
                      <bdi dir="ltr" className={styles.selectedModel}>
                        {decision.selected.providerId} / {decision.selected.modelId}
                      </bdi>
                      <span className="dev-tag">Context: {decision.contextFit}</span>
                      <span className="dev-tag">Cost: {decisionCostBasis}</span>
                    </div>
                    <strong className={styles.decisionLabel}>WHY</strong>
                    <ul className={styles.reasonList}>
                      {decision.reasons.map((reason, index) => (
                        <li key={index}>{reason}</li>
                      ))}
                    </ul>
                    <p className={styles.decisionNote}>
                      Routing decision only · no model inference, generation or task execution is implied.
                      {healthEvidence ? ` Health evidence: ${healthEvidence}.` : ""}
                    </p>
                    {decision.fallbackChain.length > 0 ? (
                      <div className={styles.fallbackRow}>
                        <strong className={styles.decisionLabel}>FALLBACK</strong>
                        <div className={styles.fallbackChips}>
                          {decision.fallbackChain.map((item, index) => (
                            <span key={index} className="dev-tag">
                              <bdi dir="ltr">
                                {item.providerId} / {item.modelId}
                              </bdi>
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </>
                ) : decision ? (
                  <>
                    <div className={styles.selectedStrip}>
                      <span className="dev-tag" data-tone="bad">
                        UNAVAILABLE
                      </span>
                      <bdi dir="ltr" className={styles.selectedModel}>
                        {decision.taskClass} · {decision.mode.toUpperCase()}
                      </bdi>
                    </div>
                    <strong className={styles.decisionLabel}>BLOCKER</strong>
                    <p className={styles.decisionNote} role="alert">
                      {decision.blocker ?? "No model matched this request and no fallback was permitted."}
                    </p>
                    {decision.reasons.length > 0 ? (
                      <>
                        <strong className={styles.decisionLabel}>WHY</strong>
                        <ul className={styles.reasonList}>
                          {decision.reasons.map((reason, index) => (
                            <li key={index}>{reason}</li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                    <p className={styles.decisionNote}>
                      Routing decision only · no model inference, generation or task execution is implied.
                    </p>
                  </>
                ) : (
                  <div className={styles.decisionIdle}>
                    <p role="status">
                      {loading
                        ? "Evaluating the request…"
                        : "Run the router to view the selected model, routing reasons, and fallback order."}
                    </p>
                    <div className={styles.decisionWaveWrap} aria-hidden="true">
                      <svg className={styles.decisionWave} viewBox="0 0 400 108" preserveAspectRatio="none">
                        <path
                          d="M0 96 C 40 96 44 44 78 44 C 110 44 112 88 142 88 C 176 88 180 24 214 24 C 248 24 252 78 284 78 C 320 78 326 34 360 34 C 380 34 388 56 400 62"
                          fill="none"
                          stroke="var(--brand)"
                          strokeWidth="1.4"
                          opacity=".7"
                        />
                        <path
                          d="M0 104 C 46 104 52 70 92 70 C 132 70 138 96 176 96 C 214 96 222 48 258 48 C 296 48 302 88 340 88 C 366 88 382 70 400 76"
                          fill="none"
                          stroke="var(--brand)"
                          strokeWidth="1"
                          opacity=".45"
                        />
                      </svg>
                    </div>
                  </div>
                )}

                {decision && decision.candidates.length > 0 ? (
                  <div className={styles.candidates}>
                    <strong className={styles.decisionLabel}>
                      CANDIDATES ({decision.candidates.length})
                    </strong>
                    <div
                      className={styles.candidateScroll}
                      tabIndex={0}
                      role="region"
                      aria-label="Routing candidates"
                      data-audit-allow-clip="Routing candidates table scrolls inside the decision panel"
                    >
                      <table className={styles.candidateTable}>
                        <thead>
                          <tr>
                            <th scope="col">Provider</th>
                            <th scope="col">Model</th>
                            <th scope="col">Score</th>
                            <th scope="col">Accepted</th>
                            <th scope="col">Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          {decision.candidates.map((candidate, index) => (
                            <tr key={index}>
                              <td>{candidate.providerId}</td>
                              <td>{candidate.modelId}</td>
                              <td>{candidate.score.toFixed(1)}</td>
                              <td>
                                <span className="dev-tag" data-tone={candidate.accepted ? "ok" : "bad"}>
                                  {candidate.accepted ? "YES" : "NO"}
                                </span>
                              </td>
                              <td>{candidate.rejectionReason ?? "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}
              </div>

              {outcomeActive ? (
                <div className={styles.outcomeBrief}>
                  {loading ? (
                    <>
                      <span className="dev-tag">ROUTING…</span>
                      <span className={styles.briefText}>Evaluating the request…</span>
                    </>
                  ) : error ? (
                    <>
                      <span className="dev-tag" data-tone="bad">
                        ROUTE FAILED
                      </span>
                      <span className={styles.briefText}>{error}</span>
                    </>
                  ) : decision?.status === "resolved" && decision.selected ? (
                    <>
                      <span className="dev-tag" data-tone="ok">
                        SELECTED
                      </span>
                      <bdi dir="ltr" className={styles.briefText}>
                        {decision.selected.providerId} / {decision.selected.modelId}
                      </bdi>
                    </>
                  ) : decision ? (
                    <>
                      <span className="dev-tag" data-tone="bad">
                        UNAVAILABLE
                      </span>
                      <span className={styles.briefText}>{decision.blocker ?? "No model matched this request."}</span>
                    </>
                  ) : null}
                  {decision || error ? (
                    <button type="button" className={styles.briefOpen} onClick={() => setSheetOpen(true)}>
                      Details
                    </button>
                  ) : null}
                </div>
              ) : null}
            </section>
          </div>
        </div>
      </AiCenterPage>
    </div>
  );
}
