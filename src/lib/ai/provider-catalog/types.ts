/**
 * KNOUX provider catalog — data types.
 *
 * This module is deliberately free of `server-only` and of any runtime import
 * so that client components can import the types. The only runtime entry point
 * for the catalog is `./index.ts`.
 */

export type CatalogIntegrationState =
  | 'REGISTERED'
  | 'PREPARED'
  | 'UNVERIFIED'
  | 'CATALOG_ONLY'
  | 'DISABLED';

export type CatalogHosting = 'CLOUD' | 'GATEWAY' | 'LOCAL' | 'SELF_HOSTED';

export type CatalogCategory =
  | 'INTELLIGENCE'
  | 'GATEWAY'
  | 'LOCAL_RUNTIME'
  | 'CODING_AGENT'
  | 'CUSTOM';

export type CatalogAuthType =
  | 'API_KEY'
  | 'LOCAL_ENDPOINT'
  | 'CLI_PROFILE'
  | 'CUSTOM_ENDPOINT';

export type CatalogDiscoveryStrategy =
  | 'MODELS_ENDPOINT'
  | 'COMPLETION_PROBE'
  | 'STATIC_CATALOG'
  | 'MANUAL'
  | 'NONE';

export type CatalogCapabilityState = 'SUPPORTED' | 'UNSUPPORTED' | 'UNKNOWN';

export type CatalogCapabilities = {
  streaming: CatalogCapabilityState;
  tools: CatalogCapabilityState;
  structuredOutput: CatalogCapabilityState;
  vision: CatalogCapabilityState;
};

export type CatalogEntry = {
  /** Canonical provider id (matches adapter id when registered). */
  id: string;
  name: string;
  /** Directory name under `providers/` or `candidates/`. */
  slug: string;
  category: CatalogCategory;
  /** Human label, e.g. 'Intelligence provider', 'Gateway', 'Local runtime'. */
  providerType: string;
  /** One factual sentence, no marketing claims. */
  description: string;
  officialUrl: string | null;
  /** Official documentation. */
  docsUrl: string | null;
  /** API-key console page. */
  keysUrl: string | null;
  apiEndpoint: string | null;
  hosting: CatalogHosting;
  authType: CatalogAuthType;
  envVars: string[];
  discoveryStrategy: CatalogDiscoveryStrategy;
  capabilities: CatalogCapabilities;
  adapterStatus: 'REGISTERED' | 'NOT_REGISTERED';
  integrationState: CatalogIntegrationState;
  /** ISO date when this entry was verified against official docs, or null. */
  verifiedAt: string | null;
  featured: boolean;
  localRuntime: boolean;
  /** Number of published/static model identities known without a key. */
  staticModelCount: number;
};
