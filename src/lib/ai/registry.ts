import "server-only";
import { createHash } from "node:crypto";
import { providerEnabled, providerRuntimeContext, runtimeNamespace, providerRuntimeKey } from "./provider-os/runtime-context";
import type { ProviderAdapter } from "./contract";
import { OpenAIAdapter } from "./adapters/openai";
import { AnthropicAdapter } from "./adapters/anthropic";
import { GeminiAdapter } from "./adapters/gemini";
import { OpenRouterAdapter } from "./adapters/openrouter";
import { GroqAdapter } from "./adapters/groq";
import { MistralAdapter } from "./adapters/mistral";
import { DeepSeekAdapter } from "./adapters/deepseek";
import { QwenAdapter } from "./adapters/qwen";
import { GrokAdapter } from "./adapters/grok";
import { OpenCodeGoAdapter } from "./adapters/opencode-go";
import { OpenCodeConsoleV2Adapter } from "./adapters/opencode-console-v2";
import { OllamaAdapter } from "./adapters/ollama";
import { LMStudioAdapter } from "./adapters/lm-studio";
import { CustomOpenAIAdapter } from "./adapters/custom-openai";
import { NvidiaNimAdapter } from "./adapters/nvidia";

import type {
  ProviderHealth,
  CapabilityState,
  SupportState,
  NormalizedError,
  NormalizedModel,
  DiscoveryResult,
  DiscoveryCacheEntry,
  DiscoverySource,
  AcceptanceResult,
} from "./types";

/**
 * Provider registry. Singleton that holds all adapter instances and
 * coordinates health tracking, discovery caching, and usage metering.
 *
 * Every method is server-only. The registry never exposes credentials.
 */

let _adapters: ProviderAdapter[] | null = null;

export function getRegisteredAdapters(): ProviderAdapter[] {
  if (_adapters) return _adapters;
  _adapters = [
    new OpenAIAdapter(),
    new AnthropicAdapter(),
    new GeminiAdapter(),
    new OpenRouterAdapter(),
    new GroqAdapter(),
    new MistralAdapter(),
    new DeepSeekAdapter(),
    new QwenAdapter(),
    new GrokAdapter(),
    new OpenCodeGoAdapter(),
    new OpenCodeConsoleV2Adapter(),
    new OllamaAdapter(),
    new LMStudioAdapter(),
    new CustomOpenAIAdapter(),
    // NVIDIA NIM joins the SAME canonical registry — one adapter identity,
    // Connect-backed credentials on Vercel, env fallback for local dev. It
    // carries its own adapter because NIM is not "any OpenAI-compatible
    // host": its listing endpoint does not authenticate, its failures are
    // structured, and its reasoning models answer in the reasoning field.
    // The remaining vendor configs stay defined but unregistered until each
    // one is individually integrated and verified.
    new NvidiaNimAdapter(),
  ];
  return _adapters;
}

export function getAdapters(): ProviderAdapter[] {
  return getRegisteredAdapters().filter(adapter => providerEnabled(adapter.id));
}

export function getAdapter(providerId: string): ProviderAdapter | null {
  return getAdapters().find((a) => a.id === providerId) ?? null;
}

// ---------------------------------------------------------------------------
// Health tracking (in-memory, per-server-instance)
// ---------------------------------------------------------------------------

type HealthRecord = {
  providerId: string;
  auth: CapabilityState;
  discovery: CapabilityState;
  generation: CapabilityState;
  streaming: CapabilityState;
  tools: SupportState;
  vision: SupportState;
  structuredOutput: SupportState;
  lastTestedAt: string | null;
  lastError: NormalizedError | null;
  latencyMs: number | null;
  /**
   * The credential the health was measured against.
   *
   * The health is process-local and the credential is not: a rotated key in a
   * live process would otherwise keep the health of the old key, and the
   * interface would report an authentication that was measured against a
   * credential nobody holds any more.
   */
  credentialFingerprint: string | null;
};

const healthRecords = new Map<string, HealthRecord>();

function initHealthRecord(providerId: string): HealthRecord {
  return {
    providerId,
    auth: "UNCONFIGURED",
    discovery: "UNCONFIGURED",
    generation: "UNCONFIGURED",
    streaming: "UNCONFIGURED",
    tools: "UNKNOWN",
    vision: "UNKNOWN",
    structuredOutput: "UNKNOWN",
    lastTestedAt: null,
    lastError: null,
    latencyMs: null,
    credentialFingerprint: null,
  };
}

/**
 * The fingerprint of the credential a provider is configured with.
 *
 * It is a digest, never the credential: the point is to tell two credentials
 * apart, not to publish either of them. A provider that needs no credential
 * has none, and its fingerprint is null.
 */
export function credentialFingerprint(
  adapter: ProviderAdapter,
  env: Record<string, string | undefined>,
): string | null {
  const parts: string[] = [];
  for (const name of adapter.requiredEnv) {
    const value = env[name]?.trim();
    if (value) parts.push(`${name}=${value}`);
  }
  if (!parts.length) return null;
  // The order is the locale's, not the code point's: two credentials with the
  // same variables in a different order are the same credential, and the
  // digest has to say so on every host.
  return createHash("sha256").update(parts.sort((a, b) => a.localeCompare(b)).join("\n")).digest("hex").slice(0, 16);
}

function getHealthRecord(providerId: string): HealthRecord {
  const key = providerRuntimeKey(providerId);
  if (!healthRecords.has(key)) {
    if (healthRecords.size >= 2048) healthRecords.delete(healthRecords.keys().next().value!);
    healthRecords.set(key, { ...initHealthRecord(providerId), ...providerRuntimeContext()?.seedHealth.get(providerId) });
  }
  return healthRecords.get(key)!;
}

export function updateHealth(
  providerId: string,
  updates: Partial<HealthRecord>,
): void {
  const record = getHealthRecord(providerId);
  Object.assign(record, updates, { lastTestedAt: new Date().toISOString() });
}

export function getHealth(providerId: string): HealthRecord {
  return getHealthRecord(providerId);
}

/**
 * Build a client-safe provider health snapshot. Never includes secrets,
 * full error messages, or credential values.
 */
export function buildProviderHealth(
  adapter: ProviderAdapter,
  env: Record<string, string | undefined>,
): ProviderHealth {
  const configured = adapter.isConfigured(env);
  const health = getHealth(adapter.id);

  // If not configured, everything is UNCONFIGURED
  if (!configured) {
    return {
      providerId: adapter.id,
      displayName: adapter.displayName,
      transport: adapter.transport,
      configured: false,
      auth: "UNCONFIGURED",
      discovery: "UNCONFIGURED",
      generation: "UNCONFIGURED",
      streaming: "UNCONFIGURED",
      tools: "UNKNOWN",
      vision: "UNKNOWN",
      structuredOutput: "UNKNOWN",
      modelCount: null,
      lastTestedAt: null,
      lastError: null,
      latencyMs: null,
      rateLimits: null,
    };
  }

  // Start with stored health; if configured but never tested, show CONFIGURED_UNTESTED
  const authState =
    health.auth === "UNCONFIGURED" ? "CONFIGURED_UNTESTED" : health.auth;
  const discoveryState =
    health.discovery === "UNCONFIGURED"
      ? "CONFIGURED_UNTESTED"
      : health.discovery;
  const generationState =
    health.generation === "UNCONFIGURED"
      ? "CONFIGURED_UNTESTED"
      : health.generation;
  const streamingState =
    health.streaming === "UNCONFIGURED"
      ? "CONFIGURED_UNTESTED"
      : health.streaming;

  // Capabilities from adapter declaration, refined by health records
  const caps = adapter.capabilities();

  return {
    providerId: adapter.id,
    displayName: adapter.displayName,
    transport: adapter.transport,
    configured: true,
    auth: authState,
    discovery: discoveryState,
    generation: generationState,
    streaming: streamingState,
    tools:
      health.tools !== "UNKNOWN"
        ? health.tools
        : caps.tools
          ? "SUPPORTED"
          : "UNSUPPORTED",
    vision:
      health.vision !== "UNKNOWN"
        ? health.vision
        : caps.vision
          ? "SUPPORTED"
          : "UNSUPPORTED",
    structuredOutput:
      health.structuredOutput !== "UNKNOWN"
        ? health.structuredOutput
        : caps.structuredOutput
          ? "SUPPORTED"
          : "UNSUPPORTED",
    // The count is the size of the catalogue the provider actually returned,
    // not the size of the subset that happens to be build-eligible. A
    // provider with 72 published models and 30 usable ones has 72 models.
    modelCount: (() => {
      const cached = getDiscoveryCache(adapter.id);
      if (!cached) return null;
      return cached.catalogModels?.length ?? cached.models.length;
    })(),
    lastTestedAt: health.lastTestedAt,
    lastError: health.lastError,
    latencyMs: health.latencyMs,
    rateLimits: null, // Populated after generation calls
  };
}

/**
 * Collapse a measured capability state into a deliverable acceptance verdict.
 *
 * The rule the runtime must never break: the presence of a credential is not
 * evidence. Only a state actually measured by a live call may report PASS, and
 * a state that has never been exercised stays UNTESTED rather than widening to
 * a success.
 */
function acceptanceOf(
  state: CapabilityState | SupportState,
  configured: boolean,
): AcceptanceResult {
  if (!configured || state === "UNCONFIGURED") return "BLOCKED";
  switch (state) {
    case "AUTHENTICATED":
    case "DISCOVERY_VERIFIED":
    case "GENERATION_VERIFIED":
    case "STREAMING_VERIFIED":
    case "TOOLS_VERIFIED":
    case "VISION_VERIFIED":
    case "STRUCTURED_OUTPUT_VERIFIED":
    case "VERIFIED":
      return "PASS";
    case "SUPPORTED":
      return "UNTESTED";
    case "FAILED":
    case "RATE_LIMITED":
    case "DEGRADED":
      return "FAIL";
    case "UNSUPPORTED":
      return "UNSUPPORTED";
    case "BLOCKED":
      return "BLOCKED";
    default:
      // CONFIGURED_UNTESTED and UNKNOWN both mean "not measured".
      return "UNTESTED";
  }
}

export function allProviderHealth(
  env: Record<string, string | undefined>,
): ProviderHealth[] {
  return getAdapters().map((adapter) => {
    const snapshot = buildProviderHealth(adapter, env);
    return {
      ...snapshot,
      acceptance: {
        auth: acceptanceOf(snapshot.auth, snapshot.configured),
        discovery: acceptanceOf(snapshot.discovery, snapshot.configured),
        generation: acceptanceOf(snapshot.generation, snapshot.configured),
        streaming: acceptanceOf(snapshot.streaming, snapshot.configured),
        tools: acceptanceOf(snapshot.tools, snapshot.configured),
        vision: acceptanceOf(snapshot.vision, snapshot.configured),
        structuredOutput: acceptanceOf(
          snapshot.structuredOutput,
          snapshot.configured,
        ),
      },
    };
  });
}

// ---------------------------------------------------------------------------
// Discovery cache
// ---------------------------------------------------------------------------

const DISCOVERY_TTL_MS = 10 * 60 * 1000; // 10 minutes
const discoveryCache = new Map<string, DiscoveryCacheEntry>();

export function getDiscoveryCache(
  providerId: string,
): DiscoveryCacheEntry | null {
  const key = providerRuntimeKey(providerId);
  const seed = providerRuntimeContext()?.seedModels.get(providerId);
  const seeded = seed ? { providerId, models: seed.models.filter(model=>model.modalities.text&&model.catalog?.buildEligible!==false), catalogModels:seed.models, source: "LIVE" as const, discoveredAt: seed.discoveredAt, expiresAt: new Date(Date.parse(seed.discoveredAt) + DISCOVERY_TTL_MS).toISOString() } : null;
  const entry = discoveryCache.get(key) ?? seeded;
  if (!entry) return null;
  if (Date.now() > new Date(entry.expiresAt).getTime()) {
    discoveryCache.delete(key);
    return null;
  }
  return entry;
}

export function setDiscoveryCache(
  providerId: string,
  models: NormalizedModel[],
  source: DiscoverySource,
  catalogModels?: NormalizedModel[],
): void {
  const now = new Date();
  const expires = new Date(now.getTime() + DISCOVERY_TTL_MS);
  if (discoveryCache.size >= 2048) discoveryCache.delete(discoveryCache.keys().next().value!);
  discoveryCache.set(providerRuntimeKey(providerId), {
    providerId,
    models,
    catalogModels:catalogModels??models,
    discoveredAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    source,
  });
}

export function clearDiscoveryCache(providerId?: string): void {
  if (providerId) {
    discoveryCache.delete(providerRuntimeKey(providerId));
    providerRuntimeContext()?.seedModels.delete(providerId);
  } else {
    for (const key of discoveryCache.keys()) if (key.startsWith(`${runtimeNamespace()}:`)) discoveryCache.delete(key);
    providerRuntimeContext()?.seedModels.clear();
  }
}

export async function discoverProviderModels(
  providerId: string,
  env: Record<string, string | undefined>,
  forceRefresh = false,
): Promise<DiscoveryResult> {
  const adapter = getAdapter(providerId);
  if (!adapter) {
    return {
      providerId,
      models: [],
      source: "UNKNOWN",
      discoveredAt: new Date().toISOString(),
      error: {
        category: "UNKNOWN",
        message: "Unknown provider",
        safeMessage: `No adapter for ${providerId}`,
        httpStatus: null,
        providerErrorId: null,
        retryable: false,
      },
      fromCache: false,
    };
  }

  if (!forceRefresh) {
    const cached = getDiscoveryCache(providerId);
    if (cached) {
      return {
        providerId,
        models: cached.models,
        catalogModels:cached.catalogModels,
        source: "CACHED_LIVE",
        discoveredAt: cached.discoveredAt,
        error: null,
        fromCache: true,
      };
    }
  }

  if (forceRefresh) clearDiscoveryCache(providerId);

  const result = await adapter.discoverModels(env);
  if (result.models.length > 0 && result.source === "LIVE") {
    setDiscoveryCache(providerId, result.models.filter(model=>model.modalities.text&&model.catalog?.buildEligible!==false), result.source,result.catalogModels??result.models);
  }
  return result;
}

export async function discoverAllModels(
  env: Record<string, string | undefined>,
  forceRefresh = false,
): Promise<DiscoveryResult[]> {
  const results: DiscoveryResult[] = [];
  for (const adapter of getAdapters()) {
    results.push(await discoverProviderModels(adapter.id, env, forceRefresh));
  }
  return results;
}

/**
 * Resolve the runtime before a decision is made.
 *
 * A decision needs two things: the catalogue the router reads and the health
 * the router filters by. Both are process-local, and a process that has just
 * started has neither -- a cold function, a fresh container, a restarted
 * server. A router that reads an empty cache answers "no models are
 * available", which is true about the cache and false about the providers.
 *
 * So the routes that decide ask the providers to prove themselves first: the
 * adapter is probed, which authenticates it, and its catalogue is discovered,
 * which verifies the discovery. The answers are then held -- the health for
 * the life of the process, the catalogue for the life of the cache -- so this
 * costs one round trip per provider, not one per request.
 *
 * The prepare route used to do this by hand. The router and Senshial did
 * not, and a cold server made them answer that no model existed while the
 * model page, one request away, was showing a hundred. One implementation,
 * so the three routes cannot drift apart again.
 *
 * A provider that refuses is not a provider without models: the refusal is
 * recorded in its health and the others are still resolved.
 *
 * A provider that was measured and failed is not measured again on every
 * request. The refusal is remembered for a minute, because a provider that
 * did not answer a minute ago may answer now, and a request must not pay for
 * a timeout twice. A credential that changed is never remembered: it is
 * measured at once.
 */
const FAILED_RETRY_MS = 60 * 1000;

export async function resolveRuntime(
  env: Record<string, string | undefined>,
  options: { providerIds?: readonly string[] } = {},
): Promise<void> {
  const adapters = getAdapters().filter((adapter) =>
    adapter.isConfigured(env) &&
    (!options.providerIds || options.providerIds.includes(adapter.id)));
  await Promise.allSettled(adapters.map(async (adapter) => {
    // A scoped profile carries its own measured state: the provider service
    // verified it against the vault credential and read its catalogue. That
    // state is the authority, and measuring it here would measure it again
    // against a credential the process does not own.
    const seeded = providerRuntimeContext()?.seedHealth.get(adapter.id);
    if (seeded) {
      await discoverProviderModels(adapter.id, env);
      return;
    }
    const health = getHealth(adapter.id);
    // The credential is part of the question. A rotated key is a different
    // credential, and the health of the old one does not answer for it.
    const fingerprint = credentialFingerprint(adapter, env);
    const credentialChanged = health.credentialFingerprint !== fingerprint;
    const recentlyFailed =
      health.auth === "FAILED" &&
      !credentialChanged &&
      typeof health.lastTestedAt === "string" &&
      Number.isFinite(Date.parse(health.lastTestedAt)) &&
      Date.now() - Date.parse(health.lastTestedAt) < FAILED_RETRY_MS;
    if (recentlyFailed) {
      // The refusal is still the answer. It is not measured again for a
      // minute, and it is not replaced with an empty catalogue.
      return;
    }
    if (credentialChanged || health.auth !== "AUTHENTICATED") {
      // The health that was measured against another credential does not
      // describe this one, so it is cleared before it is measured again. A
      // stale "verified" would keep a provider eligible for a credential that
      // was never measured.
      updateHealth(adapter.id, {
        auth: "CONFIGURED_UNTESTED",
        discovery: "CONFIGURED_UNTESTED",
        credentialFingerprint: fingerprint,
        lastError: null,
      });
      const probe = await adapter.probe(env);
      updateHealth(adapter.id, {
        auth: probe.authenticated ? "AUTHENTICATED" : "FAILED",
        lastError: probe.error,
        latencyMs: probe.latencyMs,
      });
      if (!probe.authenticated) return;
    }
    const discovery = await discoverProviderModels(adapter.id, env);
    updateHealth(adapter.id, {
      discovery: discovery.models.length && !discovery.error ? "DISCOVERY_VERIFIED" : "FAILED",
      lastError: discovery.error,
    });
  }));
}

export function getAllDiscoveredModels(): {
  providerId: string;
  models: NormalizedModel[];
}[] {
  const all: { providerId: string; models: NormalizedModel[] }[] = [];
  for (const adapter of getAdapters()) {
    const cached = getDiscoveryCache(adapter.id);
    if (cached) {
      all.push({ providerId: adapter.id, models: cached.models });
    }
  }
  return all;
}
