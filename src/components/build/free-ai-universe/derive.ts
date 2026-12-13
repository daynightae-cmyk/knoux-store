import type { MapMarker } from './UniverseWorldMap';
import type { ModelRow } from './useUniverseData';
import { isPositiveFree } from '@/lib/free-ai-universe/service';
import type { CatalogProvider, FreeOffer, FreeOfferClass, UniverseSnapshot, VerificationState } from '@/lib/free-ai-universe/types';

/**
 * Pure derivations over one catalogue snapshot.
 *
 * They live outside the component because they are not UI: each one is a
 * function of the snapshot and nothing else, which is what makes them testable
 * against the same records the API returns.
 */

/** A model row as the explorer consumes it: registry identity plus where it came from. */
export type CanonicalModel = {
  providerId: string;
  modelId: string;
  displayName: string;
  contextWindow: number | null;
  lifecycle: string;
  catalog?: { free: boolean | null };
  rowSource: string;
  rowError: string | null;
};

export type EvidenceRow = {
  providerName: string;
  claim: string;
  checkedAt: string;
  status: VerificationState;
  sourceUrl: string;
};

export function freeOffersOf(provider: CatalogProvider): FreeOffer[] {
  return provider.offers.filter((offer) => isPositiveFree(offer.classification));
}

/** Headquarters facts with real coordinates become map markers; nothing is projected without them. */
export function markersOf(snapshot: UniverseSnapshot | null): MapMarker[] {
  if (!snapshot) return [];
  return snapshot.providers.flatMap((provider) => provider.geo
    .filter((fact) => fact.type === 'HEADQUARTERS' && fact.latitude != null && fact.longitude != null)
    .map((fact) => ({
      providerId: provider.id,
      providerName: provider.name,
      label: fact.label,
      type: fact.type,
      latitude: fact.latitude as number,
      longitude: fact.longitude as number,
      region: fact.region,
      freeOffers: freeOffersOf(provider).length,
      verification: fact.verification,
    })));
}

export function recentEvidenceOf(snapshot: UniverseSnapshot | null, limit = 6): EvidenceRow[] {
  if (!snapshot) return [];
  const rows = snapshot.providers.flatMap((provider) => provider.offers.flatMap((offer) => offer.evidence
    .map((record) => ({
      providerName: provider.name,
      claim: record.claim,
      checkedAt: record.checkedAt,
      status: record.status,
      sourceUrl: record.sourceUrl,
    }))));
  return rows.toSorted((a, b) => b.checkedAt.localeCompare(a.checkedAt)).slice(0, limit);
}

export function latestCheckOf(snapshot: UniverseSnapshot | null): string | null {
  if (!snapshot) return null;
  const dates = snapshot.providers.flatMap((provider) => provider.offers.flatMap((offer) => offer.evidence.map((record) => record.checkedAt)));
  if (dates.length === 0) return null;
  return dates.toSorted((a, b) => a.localeCompare(b)).at(-1) ?? null;
}

export function canonicalModelsOf(rows: ModelRow[]): CanonicalModel[] {
  return rows.flatMap((row) => row.models.map((model) => ({
    ...model,
    providerId: row.providerId,
    rowSource: row.source,
    rowError: row.error,
  })));
}

export function freeByProviderOf(snapshot: UniverseSnapshot | null): Map<string, FreeOfferClass> {
  const map = new Map<string, FreeOfferClass>();
  for (const provider of snapshot?.providers ?? []) {
    const positive = provider.offers.find((offer) => isPositiveFree(offer.classification));
    if (positive) map.set(provider.id, positive.classification);
  }
  return map;
}

/**
 * Which model rows the explorer may show.
 *
 * The free/unknown filters are distinct questions: "free" means the catalogue
 * both classifies the provider as positive-free and the row carries a true free
 * flag, while "unknown" means the row's flag is explicitly null. A row whose
 * flag is false belongs to neither list.
 */
export function filterModels(
  models: CanonicalModel[],
  options: Readonly<{
    query: string;
    modelFilter: 'all' | 'free' | 'unknown';
    freeByProvider: Map<string, FreeOfferClass>;
    searchable: boolean;
  }>,
): CanonicalModel[] {
  const needle = options.query.trim().toLowerCase();
  return models.filter((model) => {
    if (options.searchable && needle && !`${model.displayName} ${model.modelId} ${model.providerId}`.toLowerCase().includes(needle)) return false;
    if (options.modelFilter === 'free') {
      const freeClass = options.freeByProvider.get(model.providerId);
      return Boolean(freeClass) && model.catalog?.free === true;
    }
    if (options.modelFilter === 'unknown') return model.catalog?.free === null;
    return true;
  });
}
