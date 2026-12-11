import type { CatalogEntry } from '@/lib/ai/provider-catalog/types';
import type { ProviderProfile } from '@/lib/ai/provider-os/types';
import { providerConnectionLabel } from '@/lib/ai/provider-os/connection-label';

/**
 * Shared vocabulary for the Providers stage.
 *
 * The reference composition (`06-providers-orbit-router.png`) speaks four
 * provider states. Each one below is a projection of a measured server fact —
 * never a decoration. A provider is `connected` only when the canonical
 * connection label is `VERIFIED`, which itself requires authenticated access
 * AND verified model discovery.
 */
export type ProviderStatus = 'connected' | 'needs-key' | 'verification' | 'unavailable';

export const STATUS_LABEL: Record<ProviderStatus, string> = {
  connected: 'Connected',
  'needs-key': 'Needs key',
  verification: 'Verification required',
  unavailable: 'Unavailable',
};

export function providerStatus(profile?: ProviderProfile): ProviderStatus {
  const label = providerConnectionLabel(profile);
  if (label === 'VERIFIED') return 'connected';
  if (label === 'NOT_CONFIGURED') return 'needs-key';
  if (label === 'SAVED_UNTESTED') return 'verification';
  // DISABLED, FAILED, UNAVAILABLE, RATE_LIMITED, QUOTA_EXCEEDED,
  // BILLING_REQUIRED and PERMISSION_DENIED are all real refusals.
  return 'unavailable';
}

/** The canonical connection label, unchanged, for the factual status line. */
export function connectionFact(profile?: ProviderProfile): string {
  return providerConnectionLabel(profile);
}

export type StageView = 'stage' | 'catalog' | 'profile';
export type RouterTab = 'Overview' | 'Models' | 'Configuration' | 'Test' | 'Limits';
export const ROUTER_TABS: readonly RouterTab[] = ['Overview', 'Models', 'Configuration', 'Test', 'Limits'];

export const UNKNOWN = 'NOT MEASURED';

export function shortDate(value: string | null | undefined): string {
  if (!value) return UNKNOWN;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? value : new Date(parsed).toISOString().slice(0, 10);
}

export function money(value: number | null | undefined): string {
  return value === null || value === undefined ? UNKNOWN : `$${value.toFixed(2)}`;
}

export function initials(name: string): string {
  const words = name.split(/[\s-]+/).filter(Boolean);
  if (!words.length) return '✦';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * Truthful model tier. The reference shows MAX / HIGH / STD chips; those are
 * marketing tiers in the artwork, so they are replaced by what the runtime
 * actually knows about a discovered model.
 */
export function modelTier(model: {
  catalog?: { free?: boolean | null; buildEligible?: boolean } | undefined;
  pricing: { inputPerMillion: number | null; outputPerMillion: number | null };
  modalities: { text: boolean };
}): { label: string; tone: 'free' | 'eligible' | 'catalog' } {
  if (model.pricing.inputPerMillion === 0 && model.pricing.outputPerMillion === 0) return { label: 'FREE', tone: 'free' };
  if (!model.modalities.text || model.catalog?.buildEligible === false) return { label: 'CATALOG', tone: 'catalog' };
  return { label: 'ELIGIBLE', tone: 'eligible' };
}

export function modelContext(contextWindow: number | null | undefined): string {
  if (contextWindow === null || contextWindow === undefined) return UNKNOWN;
  if (contextWindow >= 1000) return `${Math.round(contextWindow / 1000)}k`;
  return String(contextWindow);
}

export type CatalogFilters = {
  query: string;
  category: 'ALL' | CatalogEntry['category'];
  providerType: string;
  hosting: 'ALL' | CatalogEntry['hosting'];
  integration: 'ALL' | CatalogEntry['integrationState'];
  discovery: 'ALL' | CatalogEntry['discoveryStrategy'];
  setup: 'ALL' | 'CONFIGURED' | 'NOT_CONFIGURED';
};

export const EMPTY_FILTERS: CatalogFilters = {
  query: '',
  category: 'ALL',
  providerType: 'ALL',
  hosting: 'ALL',
  integration: 'ALL',
  discovery: 'ALL',
  setup: 'ALL',
};

export const INTEGRATION_LABEL: Record<CatalogEntry['integrationState'], string> = {
  REGISTERED: 'REGISTERED',
  PREPARED: 'PREPARED',
  UNVERIFIED: 'UNVERIFIED',
  CATALOG_ONLY: 'CATALOG ONLY',
  DISABLED: 'DISABLED',
};

export const DISCOVERY_LABEL: Record<CatalogEntry['discoveryStrategy'], string> = {
  MODELS_ENDPOINT: 'Models endpoint',
  COMPLETION_PROBE: 'Completion probe',
  STATIC_CATALOG: 'Published catalog',
  MANUAL: 'Manual configuration',
  NONE: 'No discovery',
};

export const HOSTING_LABEL: Record<CatalogEntry['hosting'], string> = {
  CLOUD: 'Cloud',
  GATEWAY: 'Gateway',
  LOCAL: 'Local runtime',
  SELF_HOSTED: 'Self-hosted',
};

export const CATEGORY_LABEL: Record<CatalogEntry['category'], string> = {
  INTELLIGENCE: 'Intelligence',
  GATEWAY: 'Gateway',
  LOCAL_RUNTIME: 'Local runtime',
  CODING_AGENT: 'Coding agent',
  CUSTOM: 'Custom endpoint',
};
