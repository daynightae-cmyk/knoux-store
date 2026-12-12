import 'server-only';

import manifestJson from './manifest.json';
import featuredJson from './featured.json';
import { getRegisteredAdapters } from '../registry';
import { providerEnabled } from '../provider-os/runtime-context';
import type { ProviderAdapter } from '../contract';
import type {
  CatalogAuthType,
  CatalogCapabilities,
  CatalogCapabilityState,
  CatalogCategory,
  CatalogDiscoveryStrategy,
  CatalogEntry,
  CatalogHosting,
  CatalogIntegrationState,
} from './types';

/**
 * KNOUX provider catalog — the only runtime entry point.
 *
 * The catalog is curated data (`manifest.json`, `featured.json`) projected onto
 * the ONE canonical runtime registry. It never creates a second registry: which
 * providers exist at runtime, what they require, what they publish and what
 * they can do is read from the registered adapters themselves.
 *
 * Nothing here measures a provider. Connection status, latency, credential
 * presence and live model counts are runtime facts owned by `../registry` and
 * are deliberately absent from this projection.
 */

type ManifestEntry = {
  id: string;
  name: string;
  slug: string;
  directory: string;
  category: CatalogCategory;
  providerType: string;
  description: string;
  officialUrl: string | null;
  docsUrl: string | null;
  keysUrl: string | null;
  apiEndpoint: string | null;
  hosting: CatalogHosting;
  authType: CatalogAuthType;
  envVars: string[];
  discoveryStrategy: CatalogDiscoveryStrategy;
  verifiedAt: string | null;
  localRuntime: boolean;
};

type ManifestFile = {
  schemaVersion: number;
  generatedAt: string;
  entries: ManifestEntry[];
};

type FeaturedFile = {
  schemaVersion: number;
  featured: string[];
};

const manifest = manifestJson as unknown as ManifestFile;
const featured = featuredJson as unknown as FeaturedFile;

/**
 * `OpenAICompatibleAdapter` keeps its configuration and its discovery path
 * behind `protected` members, so TypeScript will not let this module read them
 * directly. They are read structurally instead, and every read is validated
 * before use, so an adapter that does not expose them simply falls back to the
 * curated manifest value.
 *
 * Note on `apiEndpoint`: `baseUrl(env)` is protected and requires an env
 * object, so the catalog reports the base URL the adapter actually carries in
 * its config (constructor time). For providers whose base URL is overridable
 * per request — ollama, lm-studio, custom-openai — the runtime may resolve a
 * different endpoint from the request environment; the catalog cannot see it.
 */
type AdapterInternals = {
  config?: { baseUrl?: unknown; probeStrategy?: unknown } | null;
  discoveryPath?: unknown;
};

function readInternals(adapter: ProviderAdapter): AdapterInternals {
  return adapter as unknown as AdapterInternals;
}

/** Providers whose discovery strategy stays the curated manifest value. */
const MANIFEST_DISCOVERY_IDS = new Set(['ollama', 'lm-studio', 'custom-openai']);

function declaredBaseUrl(adapter: ProviderAdapter): string | null {
  const value = readInternals(adapter).config?.baseUrl;
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function discoveryPath(adapter: ProviderAdapter): string | null {
  const value = readInternals(adapter).discoveryPath;
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

/**
 * Derive how a registered adapter finds its models, from the adapter itself.
 *
 * - a completion-probing adapter proves the credential with a real completion
 *   and only then reads a catalogue that does not authenticate;
 * - an adapter that lists models through a models endpoint is `MODELS_ENDPOINT`;
 * - an adapter that publishes identities only is `STATIC_CATALOG`;
 * - the local runtimes and the custom endpoint keep their curated value.
 */
function deriveDiscoveryStrategy(
  adapter: ProviderAdapter,
  manifestValue: CatalogDiscoveryStrategy,
): CatalogDiscoveryStrategy {
  if (MANIFEST_DISCOVERY_IDS.has(adapter.id)) return manifestValue;
  if (readInternals(adapter).config?.probeStrategy === 'completion') return 'COMPLETION_PROBE';
  const path = discoveryPath(adapter);
  if (path !== null && /^\/models(\b|\?|$)/.test(path)) return 'MODELS_ENDPOINT';
  if (adapter.staticModels().length > 0) return 'STATIC_CATALOG';
  return manifestValue;
}

function capabilityState(declared: boolean): CatalogCapabilityState {
  return declared ? 'SUPPORTED' : 'UNSUPPORTED';
}

function unknownCapabilities(): CatalogCapabilities {
  return {
    streaming: 'UNKNOWN',
    tools: 'UNKNOWN',
    structuredOutput: 'UNKNOWN',
    vision: 'UNKNOWN',
  };
}

function adapterCapabilities(adapter: ProviderAdapter): CatalogCapabilities {
  const declared = adapter.capabilities();
  return {
    streaming: capabilityState(declared.streaming),
    tools: capabilityState(declared.tools),
    structuredOutput: capabilityState(declared.structuredOutput),
    vision: capabilityState(declared.vision),
  };
}

function computeIntegrationState(
  entry: ManifestEntry,
  registered: boolean,
): CatalogIntegrationState {
  if (registered) return providerEnabled(entry.id) ? 'REGISTERED' : 'DISABLED';

  const documented = entry.apiEndpoint !== null || entry.envVars.length > 0;
  if (entry.directory.startsWith('candidates/')) {
    return entry.verifiedAt === null && !documented ? 'UNVERIFIED' : 'PREPARED';
  }
  if (documented) return 'PREPARED';
  return entry.docsUrl !== null ? 'CATALOG_ONLY' : 'UNVERIFIED';
}

function buildEntry(
  entry: ManifestEntry,
  adapter: ProviderAdapter | undefined,
  isFeatured: boolean,
): CatalogEntry {
  const registered = adapter !== undefined;

  // The adapter is the authority on the credential names it needs. When it
  // declares none (the local runtimes), the curated configuration variables
  // are kept so the endpoint variables stay visible.
  const envVars =
    adapter && adapter.requiredEnv.length > 0
      ? [...adapter.requiredEnv]
      : [...entry.envVars];

  const apiEndpoint = (adapter ? declaredBaseUrl(adapter) : null) ?? entry.apiEndpoint;

  // A candidate has no adapter, so the runtime cannot publish static model
  // identities for it. Its declared identities live in its own `models.json`.
  const staticModelCount = adapter ? adapter.staticModels().length : 0;

  return {
    id: entry.id,
    name: entry.name,
    slug: entry.slug,
    category: entry.category,
    providerType: entry.providerType,
    description: entry.description,
    officialUrl: entry.officialUrl,
    docsUrl: entry.docsUrl,
    keysUrl: entry.keysUrl,
    apiEndpoint,
    hosting: entry.hosting,
    authType: entry.authType,
    envVars,
    discoveryStrategy: adapter
      ? deriveDiscoveryStrategy(adapter, entry.discoveryStrategy)
      : entry.discoveryStrategy,
    capabilities: adapter ? adapterCapabilities(adapter) : unknownCapabilities(),
    adapterStatus: registered ? 'REGISTERED' : 'NOT_REGISTERED',
    integrationState: computeIntegrationState(entry, registered),
    verifiedAt: entry.verifiedAt,
    featured: isFeatured,
    localRuntime: entry.localRuntime,
    staticModelCount,
  };
}

/**
 * Every catalog entry, sorted A–Z by name (case-insensitive).
 *
 * The manifest is the catalog's own inventory. An adapter registered in
 * `../registry` without a catalog directory is not invented here: adding a
 * provider to the catalog is a deliberate act, and an entry with no curated
 * metadata would be metadata this module made up.
 */
export function providerCatalog(): CatalogEntry[] {
  const adapters = new Map<string, ProviderAdapter>();
  for (const adapter of getRegisteredAdapters()) adapters.set(adapter.id, adapter);

  const featuredIds = new Set(featured.featured);

  return manifest.entries
    .map((entry) => buildEntry(entry, adapters.get(entry.id), featuredIds.has(entry.id)))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}

/** The featured ids that actually exist in the catalog, in `featured.json` order. */
export function featuredProviderIds(): string[] {
  const known = new Set(manifest.entries.map((entry) => entry.id));
  return featured.featured.filter((id) => known.has(id));
}
