"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { DiscoverySource, NormalizedError, NormalizedModel } from "@/lib/ai/types";
import { searchModels } from "@/lib/build/model-search";
import { cueAtmosphere } from "../dev/living-atmosphere";
import { LivingSigil } from "../dev/LivingSigil";
import { useBuildWorkspace } from "../workspace/KnouxBuildWorkspace";
import { useBuildSession } from "../workspace/BuildSession";
import { AiCenterNav } from "./AiCenterLayout";
import styles from "./model-discovery.module.css";

type ModelEntry = {
  providerId: string;
  models: NormalizedModel[];
  source: DiscoverySource;
  discoveredAt: string | null;
  /**
   * Why a provider refused, when it refused. A refusal is not an empty
   * catalogue: the provider answered, and the answer was "no".
   */
  error: NormalizedError | null;
};

const discoveryDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});
const modelNameOrder = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

const CAPABILITY_KEYS = [
  ["tools", "Tools"],
  ["vision", "Vision"],
  ["streaming", "Streaming"],
  ["reasoning", "Reasoning"],
  ["structuredOutput", "Structured"],
] as const;

function compactNumber(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return value.toLocaleString();
}

/**
 * The card window is sized from the measured grid box: columns from the real
 * width, rows from the real height. A fixed count would either leave the
 * viewport half empty or push the last row out of frame; this always fills
 * exactly the space the layout gives it, at every required viewport.
 */
const CARD_MIN = 230;
const CARD_ROW_ESTIMATE = 186;
const GRID_GAP = 9;
function useGridCapacity(node: HTMLDivElement | null) {
  const [capacity, setCapacity] = useState(10);
  useEffect(() => {
    if (!node) return;
    const compute = () => {
      const width = node.clientWidth;
      const height = node.clientHeight;
      if (!width || !height) return;
      const columns = Math.max(1, Math.floor((width + GRID_GAP) / (CARD_MIN + GRID_GAP)));
      const rows = Math.max(1, Math.floor((height + GRID_GAP) / (CARD_ROW_ESTIMATE + GRID_GAP)));
      const next = Math.max(1, columns * rows);
      setCapacity((current) => (current === next ? current : next));
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return capacity;
}

export function AiModelsPage() {
  const { state, dispatch } = useBuildWorkspace();
  const session = useBuildSession();
  const canRead = session.authenticated || session.canRead;
  const [data, setData] = useState<ModelEntry[]>([]);
  const [pending, setPending] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string>();
  const [filter, setFilter] = useState("");
  const [provider, setProvider] = useState("");
  const [capability, setCapability] = useState("");
  const [descending, setDescending] = useState(false);
  const [page, setPage] = useState(0);
  const [refusalsOpen, setRefusalsOpen] = useState<boolean | null>(null);
  const narrow = useSyncExternalStore(
    (onChange) => { const query = window.matchMedia("(max-width: 640px)"); query.addEventListener("change", onChange); return () => query.removeEventListener("change", onChange); },
    () => window.matchMedia("(max-width: 640px)").matches,
    () => false,
  );
  const [gridNode, setGridNode] = useState<HTMLDivElement | null>(null);
  const pageSize = useGridCapacity(gridNode);

  useEffect(() => {
    if (!canRead) return;
    const controller = new AbortController();
    const timeout = AbortSignal.timeout(30_000);
    const signal = AbortSignal.any([controller.signal, timeout]);

    async function readCatalog() {
      try {
        if (attempt > 0) {
          const refresh = await fetch("/api/build/ai/models/refresh", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: "{}",
            signal,
          });
          if (!refresh.ok) throw new Error(refresh.status === 401 || refresh.status === 403
            ? "Sign in with Build access to refresh discovery."
            : "Model discovery could not be refreshed.");
        }
        const response = await fetch("/api/build/ai/models", { cache: "no-store", signal });
        if (!response.ok) throw new Error(response.status === 401 || response.status === 403
          ? "Sign in with Build access to view the model catalog."
          : "The model catalog could not be loaded.");
        const catalog: { providers: ModelEntry[] } = await response.json();
        if (!Array.isArray(catalog.providers)) throw new Error("The model catalog returned an invalid response.");
        if (!controller.signal.aborted) {
          setData(catalog.providers);
          // A completed discovery is a real event: the sky answers once.
          if (attempt > 0) cueAtmosphere("success");
        }
      } catch (failure) {
        if (!controller.signal.aborted) {
          setError(timeout.aborted
            ? "Discovery timed out. Refresh to try again."
            : failure instanceof Error ? failure.message : "The model catalog is unavailable.");
          if (attempt > 0) cueAtmosphere("error");
        }
      } finally {
        if (!controller.signal.aborted) setPending(false);
      }
    }

    void readCatalog();
    return () => controller.abort();
  }, [attempt, canRead]);

  function refreshCatalog() {
    if (!canRead) return;
    cueAtmosphere("confirm");
    setError(undefined);
    setPending(true);
    setAttempt((current) => current + 1);
  }

  const models = useMemo(() => data.flatMap((entry) => entry.models.map((model) => ({
    ...model,
    source: model.source === "LIVE" && entry.source === "CACHED_LIVE" ? entry.source : model.source,
    discoveredAt: model.discoveredAt ?? entry.discoveredAt,
  }))), [data]);
  const providers = useMemo(() => [...new Set(data.filter((entry) => entry.models.length).map((entry) => entry.providerId))]
    .sort((a, b) => modelNameOrder.compare(a, b)), [data]);
  const providerFilter = providers.includes(provider) ? provider : "";
  const filtered = useMemo(() => searchModels(models, filter, providerFilter, capability ? capability as keyof NormalizedModel["capabilities"] : undefined)
    .sort((a, b) => (descending ? -1 : 1) * modelNameOrder.compare(a.displayName, b.displayName)), [models, filter, providerFilter, capability, descending]);
  /**
   * A provider is live when its catalogue came from the provider itself.
   * `CACHED_LIVE` is that same reading held for the cache's lifetime, so it
   * is a live catalogue too -- saying "0 live providers" because the answer
   * was served from the cache would be true about the transport and false
   * about the provider.
   */
  const liveProviders = data.filter((entry) => (entry.source === "LIVE" || entry.source === "CACHED_LIVE") && entry.models.length).length;
  const cachedProviders = data.filter((entry) => entry.source === "CACHED_LIVE" && entry.models.length).length;
  const refusals = data.filter((entry) => entry.error);
  /**
   * A model is published, and it is buildable. The catalogue publishes what
   * the provider offers — including the models this workspace has switched
   * off, the embeddings and the classifiers. The card says plainly which ones
   * a build may actually choose, so the operator never discovers the
   * difference by being refused.
   */
  const buildable = (model: NormalizedModel) =>
    model.modalities.text && model.lifecycle !== "deprecated" && model.catalog?.buildEligible !== false;
  const buildableCount = models.filter(buildable).length;

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageSafe = Math.min(page, pages - 1);
  const windowed = filtered.slice(pageSafe * pageSize, (pageSafe + 1) * pageSize);
  const selectedProvider = state.ai.providerId;
  const selectedModel = state.ai.modelId;

  const selectModel = (model: NormalizedModel) => {
    dispatch({ type: "ai/routing-mode", mode: "manual" });
    dispatch({ type: "ai/selection", providerId: model.providerId, modelId: model.modelId });
    dispatch({ type: "activity/record", message: `Model selected for manual routing: ${model.providerId} / ${model.modelId}` });
    cueAtmosphere("confirm");
  };

  const shownError = error ?? (canRead ? undefined : "Sign in with Build access to view the model catalog.");
  const shownPending = canRead && pending;
  const statLine = shownPending && !models.length
    ? "Reading model catalog…"
    : shownError && !models.length
      ? "Catalog unavailable"
      : null;

  return (
    <div className={`dev-route ${styles.discovery}`} data-discovering={shownPending ? "true" : undefined} data-reduced={state.preferences.motion === "reduced" ? "" : undefined}>
      <section className={styles.shell} aria-label="Model Discovery">
        <header className={styles.bar}>
          <div className={styles.barTitle}>
            <span className={styles.kicker}>AI RUNTIME / MODELS</span>
            <h1>Model Discovery</h1>
          </div>
          <div className={styles.stats} aria-live="polite">
            {statLine ? <span className={styles.stat} data-tone="dim">{statLine}</span> : <>
              <span className={styles.stat}><b>{models.length.toLocaleString()}</b> models</span>
              <span className={styles.stat}><b>{liveProviders}</b> live</span>
              {cachedProviders ? <span className={styles.stat}><b>{cachedProviders}</b> cached</span> : null}
              <span className={styles.stat} data-tone={refusals.length ? "warn" : undefined}><b>{refusals.length}</b> refused</span>
              <span className={styles.stat}><b>{buildableCount.toLocaleString()}</b> buildable</span>
            </>}
          </div>
          {canRead ? (
            <button type="button" className={styles.refresh} data-primary-cta onClick={refreshCatalog} disabled={shownPending}>
              <span aria-hidden="true">⟳</span> {shownPending ? "Discovering…" : "Refresh discovery"}
            </button>
          ) : (
            /* Signed out is not a discovery in progress: the catalog cannot be
               read without an authenticated workspace, so the action is the
               real sign-in path instead of a disabled spinner button. */
            <Link className={styles.refresh} href="/login?next=%2Fbuild%2Fai%2Fmodels">
              Sign in to discover <span aria-hidden="true">↗</span>
            </Link>
          )}
        </header>

        <div className={styles.navRow}>
          <AiCenterNav />
        </div>

        <div className={styles.filters}>
          <label className={styles.search}>
            <span>Search models</span>
            <span className={styles.searchIcon} aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg></span>
            <input type="search" aria-label="Search canonical models" placeholder="Model, provider or capability…" value={filter} onChange={(event) => { setFilter(event.target.value); setPage(0); }} />
          </label>
          <label className={styles.facet}>
            <span>Provider</span>
            <select aria-label="Filter models by provider" value={providerFilter} onChange={(event) => { setProvider(event.target.value); setPage(0); }}>
              <option value="">All providers</option>
              {providers.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className={styles.facet}>
            <span>Capability</span>
            <select aria-label="Filter models by capability" value={capability} onChange={(event) => { setCapability(event.target.value); setPage(0); }}>
              <option value="">All capabilities</option>
              <option value="tools">Tools</option>
              <option value="vision">Vision</option>
              <option value="streaming">Streaming</option>
              <option value="reasoning">Reasoning</option>
              <option value="structuredOutput">Structured Output</option>
            </select>
          </label>
          <button type="button" className={styles.sort} onClick={() => { setDescending((value) => !value); setPage(0); }} aria-label={`Sort by model name ${descending ? "descending" : "ascending"}`}>
            Name <span aria-hidden="true">{descending ? "▴" : "▾"}</span>
          </button>
        </div>

        {shownError ? <p className={styles.error} role="status">{shownError}{models.length ? " Previously loaded results remain visible." : ""}</p> : null}

        {refusals.length ? (
          <details className={styles.refusals} open={refusalsOpen ?? !narrow} onToggle={(event) => setRefusalsOpen((event.currentTarget as HTMLDetailsElement).open)}>
            <summary>
              <span aria-hidden="true">⊘</span> Refused discovery · {refusals.length}
              <em>{refusals.map((entry) => entry.providerId).join(" · ")}</em>
            </summary>
            <ul>
              {refusals.map((entry) => (
                <li key={entry.providerId}>
                  <span className={styles.refusalProvider}>{entry.providerId}</span>
                  <span className={styles.refusalCategory}>{entry.error?.category}</span>
                  {entry.error?.httpStatus ? <span className={styles.refusalStatus}>{entry.error.httpStatus}</span> : null}
                  <span className={styles.refusalMessage}>{entry.error?.safeMessage || entry.error?.message}</span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        <section className={`model-discovery-results ${styles.results}`} aria-labelledby="model-results-heading" aria-busy={shownPending}>
          <div className={styles.resultsHead}>
            <h2 id="model-results-heading">Models <span>({filtered.length.toLocaleString()})</span></h2>
            <div className={styles.pager} role="group" aria-label="Model pages">
              <button type="button" onClick={() => setPage(Math.max(0, pageSafe - 1))} disabled={pageSafe <= 0} aria-label="Previous page">‹</button>
              <span aria-live="polite">{pageSafe + 1} / {pages}</span>
              <button type="button" onClick={() => setPage(Math.min(pages - 1, pageSafe + 1))} disabled={pageSafe >= pages - 1} aria-label="Next page">›</button>
            </div>
          </div>
          {windowed.length ? (
            <div className={styles.cardGrid} ref={setGridNode}>
              {windowed.map((model, index) => {
                const isBuildable = buildable(model);
                const isSelected = selectedProvider === model.providerId && selectedModel === model.modelId;
                const capabilities = CAPABILITY_KEYS.filter(([key]) => model.capabilities[key] === "SUPPORTED");
                return (
                  <article key={`${model.providerId}:${model.modelId}:${index}`} className={styles.card} data-selected={isSelected ? "" : undefined} data-buildable={isBuildable}>
                    <header className={styles.cardHead}>
                      <span className={styles.providerMark} aria-hidden="true">{model.providerId.slice(0, 2).toUpperCase()}</span>
                      <div className={styles.cardTitles}>
                        <strong title={model.displayName}>{model.displayName}</strong>
                        <code title={model.modelId}>{model.modelId}</code>
                      </div>
                      <span className={styles.lifecycle} data-lifecycle={model.lifecycle}>{model.lifecycle}</span>
                    </header>
                    <div className={styles.chips}>
                      {capabilities.map(([key, label]) => <span key={key} className={styles.chip}>{label}</span>)}
                      <span className={styles.chip} data-tone="violet">{model.providerId}</span>
                      {!isBuildable ? <span className={styles.chip} data-tone="dim">not buildable</span> : null}
                    </div>
                    <dl className={styles.facts}>
                      <div><dt>Context</dt><dd>{compactNumber(model.contextWindow)}</dd></div>
                      <div><dt>Output</dt><dd>{compactNumber(model.maxOutputTokens)}</dd></div>
                      <div><dt>Source</dt><dd data-source={model.source}>{model.source === "LIVE" ? "LIVE" : model.source === "CACHED_LIVE" ? "CACHED" : "STATIC"}</dd></div>
                    </dl>
                    <footer className={styles.cardFoot}>
                      <span className={styles.discovered} title={model.discoveredAt ?? undefined}>
                        {model.discoveredAt && Number.isFinite(Date.parse(model.discoveredAt))
                          ? <time dateTime={model.discoveredAt}>{discoveryDate.format(new Date(model.discoveredAt))}</time>
                          : "Discovery time unrecorded"}
                      </span>
                      <button type="button" className={styles.select} data-selected={isSelected ? "" : undefined} disabled={!isBuildable && !isSelected} onClick={() => selectModel(model)} title={isBuildable ? "Use this model for manual routing" : "This model is not build-eligible"}>
                        {isSelected ? "Selected ✓" : "Select"}
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className={styles.empty}>
              {shownPending ? <LivingSigil context="compact" label="Reading model catalog" /> : null}
              <p>
                {shownPending
                  ? "Reading model catalog…"
                  : error && !models.length
                    ? "Catalog unavailable"
                    : models.length
                      ? "No models match these filters."
                      : refusals.length
                        ? `${refusals.length} provider${refusals.length > 1 ? "s" : ""} refused discovery — see the reasons above.`
                        : "No models discovered."}
              </p>
              {!shownPending && !error && !models.length && !refusals.length ? <small>Refresh discovery or <Link href="/build/providers">inspect providers</Link>.</small> : null}
              {!shownPending && !error && !models.length && refusals.length ? <small>Fix the credential or the workspace access, then <Link href="/build/providers">inspect providers</Link>.</small> : null}
            </div>
          )}
        </section>
      </section>
    </div>
  );
}
