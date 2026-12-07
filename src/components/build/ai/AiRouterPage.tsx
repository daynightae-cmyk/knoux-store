"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { cueAtmosphere } from "../dev/living-atmosphere";
import { DevPanel } from "../dev/DevUI";
import { providerMark } from "../providers/provider-marks";
import { useBuildWorkspace } from "../workspace/KnouxBuildWorkspace";
import { AiCenterPage } from "./AiCenterLayout";
import {
  buildOrbitalProviders,
  computeOrbitalGeometry,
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
  const [authRequired, setAuthRequired] = useState(false);
  const [providerReadError, setProviderReadError] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string>("");
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const loadProviders = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch("/api/build/ai/providers", { cache: "no-store", signal });
      if (response.status === 401 || response.status === 403) {
        setAuthRequired(true);
        setProviderReadError(null);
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
  }, []);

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
     */
    void (async () => {
      await loadProviders(controller.signal);
    })();
    window.addEventListener("knoux-provider-profiles-changed", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("knoux-provider-profiles-changed", refresh);
    };
  }, [loadProviders]);

  const orbitalProviders = useMemo(
    () => buildOrbitalProviders(initialProviders, liveHealth, state.ai.providers),
    [initialProviders, liveHealth, state.ai.providers],
  );

  const configuredCount = useMemo(
    () => orbitalProviders.filter((provider) => provider.configured).length,
    [orbitalProviders],
  );
  const totalCount = orbitalProviders.length;

  const routedProviderId = decision?.status === "resolved" ? decision.selected?.providerId ?? null : null;
  const activeFocusId = routedProviderId ?? (inspectedId || orbitalProviders[0]?.providerId || "");
  const inspectedProvider = orbitalProviders.find((provider) => provider.providerId === activeFocusId) ?? orbitalProviders[0] ?? null;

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
        throw new Error(
          res.status === 401 || res.status === 403
            ? "Sign in with Build access to resolve a route."
            : "The router could not evaluate this request.",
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

  return (
    <div className={styles.router} data-routing={loading} data-reduced={state.preferences.motion === "reduced" ? "" : undefined}>
      <AiCenterPage
        heading={
          <header className={`dev-page-heading ${styles.title}`}>
            <span className="dev-mini-label">AI RUNTIME / ROUTER</span>
            <h2>Router v2</h2>
            <p>
              Score-based routing across real registered providers with health, latency, cost, and context-fit factors.
              AUTO explains its decision. MANUAL is never silently overridden.
            </p>
          </header>
        }
      >
        <section className={styles.orbitalSection} aria-label="Provider orbital ring" data-orbital-ring>
          <div className={styles.orbitalHeader}>
            <div>
              <span className="dev-mini-label">PROVIDER ORBITAL RING</span>
              <h3 className={styles.orbitalHeading}>
                {configuredCount} / {totalCount} configured
              </h3>
            </div>
            <div className={styles.orbitalSummary} role="status">
              {configuredCount === 0
                ? authRequired
                  ? "Sign in to inspect configured provider credentials. Registered providers remain visible below."
                  : "No providers configured yet. Connect a provider in Providers to illuminate orbital nodes."
                : `${configuredCount} active provider slot${configuredCount === 1 ? "" : "s"} illuminated ahead of ${totalCount - configuredCount} unconfigured.`}
              {providerReadError ? ` ${providerReadError}` : ""}
            </div>
          </div>

          <div className={styles.orbitalStage}>
            <svg className={styles.orbitalSvg} viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">
              <ellipse className={styles.orbitRingOuter} cx="500" cy="260" rx="390" ry="192" />
              <ellipse className={styles.orbitRingInner} cx="500" cy="260" rx="238" ry="118" />
              <ellipse className={styles.orbitPulse} cx="500" cy="260" rx="390" ry="192" pathLength="1000" />
              {orbitalProviders.map((node, index) => {
                const geom = computeOrbitalGeometry(index, totalCount);
                const selectedNode = routedProviderId === node.providerId || inspectedProvider?.providerId === node.providerId;
                return (
                  <line
                    key={node.providerId}
                    x1="500"
                    y1="260"
                    x2={geom.svgX}
                    y2={geom.svgY}
                    className={styles.spoke}
                    data-configured={String(node.configured)}
                    data-selected={String(selectedNode)}
                    style={{ stroke: node.configured || selectedNode ? node.accent : undefined }}
                  />
                );
              })}
            </svg>

            <div className={styles.nucleus} data-orbital-nucleus data-mode={mode}>
              <span className={styles.nucleusEyebrow}>ROUTER</span>
              <strong className={styles.nucleusMode}>{mode.toUpperCase()}</strong>
              <span className={styles.nucleusDetail}>
                {decision?.status === "resolved" && decision.selected
                  ? `${decision.selected.providerId} / ${decision.selected.modelId}`
                  : `${configuredCount}/${totalCount} ready`}
              </span>
            </div>

            <div className={styles.orbitNodes} role="group" aria-label="Registered providers in orbital ring">
              {orbitalProviders.map((node, index) => {
                const geom = computeOrbitalGeometry(index, totalCount);
                const isInspected = inspectedProvider?.providerId === node.providerId;
                const isRouted = routedProviderId === node.providerId;
                const nodeStyle = {
                  "--node-accent": node.accent,
                  "--orbit-x": `${geom.xPct.toFixed(2)}%`,
                  "--orbit-y": `${geom.yPct.toFixed(2)}%`,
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
                    aria-pressed={isInspected}
                    style={nodeStyle}
                    onClick={() => selectOrbitalNode(node)}
                    onKeyDown={(event) => handleOrbitKeyDown(event, index)}
                  >
                    <ProviderNodeMark node={node} />
                    <span className={styles.nodeText}>
                      <span className={styles.nodeName}>{node.displayName}</span>{' '}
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
            <div className={styles.orbitalInspector} data-orbital-inspector role="region" aria-label="Selected orbital provider" aria-live="polite">
              <div className={styles.inspectorIdentity}>
                <span className={styles.inspectorSwatch} style={{ background: inspectedProvider.accent }} aria-hidden="true" />
                <div>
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
                <div>
                  <dt>Auth</dt>
                  <dd>{inspectedProvider.auth}</dd>
                </div>
                <div>
                  <dt>Models</dt>
                  <dd>{inspectedProvider.modelCount !== null ? String(inspectedProvider.modelCount) : "NOT MEASURED"}</dd>
                </div>
                <div>
                  <dt>Selected model</dt>
                  <dd>
                    {decision?.status === "resolved" && decision.selected?.providerId === inspectedProvider.providerId
                      ? decision.selected.displayName
                      : inspectedProvider.sampleModelId ?? (inspectedProvider.configured ? "Run router or discover models" : "None configured")}
                  </dd>
                </div>
              </dl>
              <div className={styles.inspectorActions}>
                {mode === "manual" ? (
                  <button
                    type="button"
                    className="dev-tab"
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

        <div className={styles.routingStage}>
          <DevPanel title="Router Input" className={styles.prompt}>
            <textarea
              className="dev-field"
              style={{
                width: "100%",
                minHeight: 60,
                padding: 12,
                fontFamily: "inherit",
              }}
              placeholder="Enter a prompt to route…"
              aria-label="Routing prompt"
              maxLength={16000}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />

            <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
              <select
                value={taskClass}
                onChange={(e) => setTaskClass(e.target.value)}
                className="dev-field"
                style={{ padding: 8 }}
                aria-label="Task class"
              >
                {TASK_CLASSES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <div className="dev-tabs" role="tablist" aria-label="Routing mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "auto"}
                  className={`dev-tab ${mode === "auto" ? "dev-tab--active" : ""}`}
                  onClick={() => setMode("auto")}
                >
                  AUTO
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "manual"}
                  className={`dev-tab ${mode === "manual" ? "dev-tab--active" : ""}`}
                  onClick={() => setMode("manual")}
                >
                  MANUAL
                </button>
              </div>
            </div>

            {mode === "manual" ? (
              <div className={styles.manualFields}>
                <input
                  className="dev-field"
                  style={{ flex: 1, padding: 8 }}
                  placeholder="Provider ID"
                  aria-label="Provider ID"
                  value={manualProvider}
                  onChange={(e) => setManualProvider(e.target.value)}
                />
                <input
                  className="dev-field"
                  style={{ flex: 1, padding: 8 }}
                  placeholder="Model ID"
                  aria-label="Model ID"
                  value={manualModel}
                  onChange={(e) => setManualModel(e.target.value)}
                />
              </div>
            ) : null}

            <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
              <label className="dev-check">
                <input
                  type="checkbox"
                  checked={visionReq}
                  onChange={(e) => setVisionReq(e.target.checked)}
                />
                Vision required
              </label>
              <label className="dev-check">
                <input
                  type="checkbox"
                  checked={toolsReq}
                  onChange={(e) => setToolsReq(e.target.checked)}
                />
                Tools required
              </label>
              <label className="dev-check">
                <input
                  type="checkbox"
                  checked={structuredReq}
                  onChange={(e) => setStructuredReq(e.target.checked)}
                />
                Structured output
              </label>
              <label className="dev-check">
                <input
                  type="checkbox"
                  checked={noFallback}
                  onChange={(e) => setNoFallback(e.target.checked)}
                />
                No fallback
              </label>
            </div>

            <div className="dev-actions" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="bo-action bo-action--primary"
                disabled={loading || (mode === "manual" && (!manualProvider.trim() || !manualModel.trim()))}
                onClick={() => void runRouter()}
              >
                {loading ? "ROUTING…" : "ROUTE"}
              </button>
            </div>
          </DevPanel>
          <section className={styles.outcome} aria-label="Route outcome" aria-busy={loading}>
            {!decision && !error && (
              <DevPanel title="Routing Decision">
                <p role="status" className="dev-note">
                  {loading
                    ? "Evaluating the request…"
                    : "Run the router to view the selected model, routing reasons, and fallback order."}
                </p>
              </DevPanel>
            )}
            {error ? (
              <p role="status" className="dev-note" style={{ color: "var(--dev-bad)" }}>
                {error}
              </p>
            ) : null}

            {decision ? (
              <DevPanel title="Routing Decision">
                {decision.status === "resolved" && decision.selected ? (
                  <>
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        marginBottom: 12,
                      }}
                    >
                      <span className="dev-tag" data-tone="ok">
                        SELECTED
                      </span>
                      <span className="dev-tag">
                        {decision.selected.providerId} / {decision.selected.modelId}
                      </span>
                      <span className="dev-tag">
                        Context: {decision.contextFit}
                      </span>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <strong>WHY</strong>
                      <ul style={{ marginTop: 6, paddingLeft: 20 }}>
                        {decision.reasons.map((r, i) => (
                          <li key={i} className="dev-note">
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {decision.fallbackChain.length > 0 ? (
                      <div>
                        <strong>FALLBACK</strong>
                        <div style={{ marginTop: 6 }}>
                          {decision.fallbackChain.map((f, i) => (
                            <span key={i} className="dev-tag" style={{ marginRight: 6 }}>
                              {f.providerId} / {f.modelId}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div
                    style={{
                      padding: 12,
                      border: "1px solid var(--dev-bad)",
                      borderRadius: 4,
                    }}
                  >
                    <strong style={{ color: "var(--dev-bad)" }}>UNAVAILABLE</strong>
                    <p className="dev-note" style={{ marginTop: 6 }}>
                      {decision.blocker}
                    </p>
                  </div>
                )}
              </DevPanel>
            ) : null}
          </section>
        </div>

        {decision && decision.candidates.length > 0 && (
          <DevPanel title={`Candidates (${decision.candidates.length})`}>
            <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Routing candidates">
              <table className="dev-kv-table" style={{ width: "100%" }}>
                <thead>
                  <tr>
                    <th>Provider</th>
                    <th>Model</th>
                    <th>Score</th>
                    <th>Accepted</th>
                    <th>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {decision.candidates.map((c, i) => (
                    <tr key={i}>
                      <td>{c.providerId}</td>
                      <td>{c.modelId}</td>
                      <td>{c.score.toFixed(1)}</td>
                      <td>
                        <span className="dev-tag" data-tone={c.accepted ? "ok" : "bad"}>
                          {c.accepted ? "YES" : "NO"}
                        </span>
                      </td>
                      <td>{c.rejectionReason ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DevPanel>
        )}
      </AiCenterPage>
    </div>
  );
}
