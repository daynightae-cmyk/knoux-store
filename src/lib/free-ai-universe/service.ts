import { curatedProviders } from './catalog';
import { effectiveClassification, isConfirmedFree, normalizeRegion, offerVerification } from './classify';
import type {
  CatalogProvider,
  FreeOffer,
  FreeOfferClass,
  UniverseMetrics,
  UniverseModel,
  UniverseSnapshot,
} from './types';

/** Minimal shape of the canonical provider-health projection we join against. */
export type ProviderHealthInput = {
  providerId: string;
  displayName: string;
  configured: boolean;
  auth: string;
  discovery: string;
  modelCount: number | null;
  lastTestedAt: string | null;
};

export type ProviderConnectionInput = {
  providerId: string;
  active: boolean;
  connection: string;
};

export type UniverseInputs = {
  health?: ProviderHealthInput[];
  connections?: ProviderConnectionInput[];
  /**
   * Adapter ids present in the canonical registry. A provider is "registered"
   * only when its id is in this list; the static catalogue flag is not trusted
   * for that answer (WP-C6).
   */
  adapterIds?: string[];
  generatedAt?: string;
};

function cloneOffer(offer: FreeOffer): FreeOffer {
  return { ...offer, evidence: [...offer.evidence], eligibility: { regions: [...offer.eligibility.regions], accountTypes: [...offer.eligibility.accountTypes] } };
}

/**
 * Apply the free-claim downgrade rule so a positive classification without a
 * source can never reach the interface as confirmed free.
 */
function sanitizeOffer(offer: FreeOffer): FreeOffer {
  const classification = effectiveClassification(offer);
  return { ...cloneOffer(offer), classification };
}

/** One model row per catalogue offer that names a model, joined against live provider connections. */
function modelsOf(providers: CatalogProvider[], connectionByProvider: Map<string, ProviderConnectionInput>): UniverseModel[] {
  const models: UniverseModel[] = [];
  for (const provider of providers) {
    for (const offer of provider.offers) {
      if (!offer.modelId) continue;
      models.push({
        providerId: provider.id,
        providerName: provider.name,
        modelId: offer.modelId,
        displayName: offer.modelId,
        classification: offer.classification,
        offerId: offer.id,
        apiIncluded: offer.apiIncluded,
        contextWindow: offer.maxContextTokens,
        availability: connectionByProvider.get(provider.id)?.active ? 'CONNECTED' : 'CATALOG_ONLY',
        verification: offerVerification(offer),
        capabilities: offer.accessScope === 'SELF_HOSTED' ? ['self-hosted'] : ['api'],
      });
    }
  }
  return models;
}

/** Regions keep the provider and positive-free offer totals their evidenced geo facts imply. */
function regionRollupOf(providers: CatalogProvider[]) {
  const regionMap = new Map<string, { providers: Set<string>; offers: number }>();
  for (const provider of providers) {
    const freeOffers = provider.offers.filter((offer) => isPositiveFree(offer)).length;
    for (const fact of provider.geo) {
      const region = normalizeRegion(fact.region);
      if (!region) continue;
      const row = regionMap.get(region) ?? { providers: new Set<string>(), offers: 0 };
      row.providers.add(provider.id);
      row.offers += freeOffers;
      regionMap.set(region, row);
    }
  }
  return regionMap;
}

function metricsOf(
  providers: CatalogProvider[],
  allOffers: FreeOffer[],
  freeOffers: FreeOffer[],
  models: UniverseModel[],
  regionMap: Map<string, { providers: Set<string>; offers: number }>,
): UniverseMetrics {
  return {
    providers: providers.length,
    offers: allOffers.length,
    knownFreeProviders: new Set(freeOffers.map((offer) => offer.providerId)).size,
    freeModels: models.filter(
      (model) =>
        model.verification === 'VERIFIED' &&
        model.classification !== 'PAID_ONLY' &&
        model.classification !== 'UNKNOWN',
    ).length,
    reviewRequired: allOffers.filter((offer) => offer.evidence.some((record) => record.status !== 'VERIFIED')).length,
    regions: regionMap.size,
  };
}

export function buildUniverse(inputs: UniverseInputs = {}): UniverseSnapshot {
  const connectionByProvider = new Map((inputs.connections ?? []).map((row) => [row.providerId, row]));

  const adapterIds = inputs.adapterIds ? new Set(inputs.adapterIds) : null;
  const providers: CatalogProvider[] = curatedProviders.map((provider) => ({
    ...provider,
    offers: provider.offers.map(sanitizeOffer),
    geo: [...provider.geo],
    // Registration is a fact about the canonical registry, not a catalogue
    // opinion. Without the registry list the honest answer is "not proven",
    // which is false — never the static flag.
    registeredAdapter: adapterIds ? adapterIds.has(provider.id) : false,
  }));

  const models = modelsOf(providers, connectionByProvider);
  const allOffers = providers.flatMap((provider) => provider.offers);
  const freeOffers = allOffers.filter((offer) => isPositiveFree(offer));
  const regionMap = regionRollupOf(providers);

  return {
    generatedAt: inputs.generatedAt ?? new Date().toISOString(),
    source: 'CURATED_CATALOG',
    providers,
    metrics: metricsOf(providers, allOffers, freeOffers, models, regionMap),
    regionRollup: [...regionMap.entries()].map(([region, row]) => ({ region, providers: row.providers.size, offers: row.offers })).toSorted((a, b) => a.region.localeCompare(b.region)),
    models,
  };
}

/**
 * Whether an offer is CONFIRMED free.
 *
 * Kept under this name because it is the predicate the audit names, but its
 * answer is now strict: a positive class whose evidence is still
 * CURATED_REVIEW_REQUIRED or STALE is not confirmed. Views that render a
 * claim use `hasFreeClaim` and show its verification state alongside it.
 */
export function isPositiveFree(offer: FreeOffer): boolean {
  return isConfirmedFree(offer);
}

/** Provider detail assembled from the same source of truth as the list. */
export function providerDetail(providerId: string, inputs: UniverseInputs = {}): CatalogProvider | null {
  const snapshot = buildUniverse(inputs);
  return snapshot.providers.find((provider) => provider.id === providerId) ?? null;
}

/**
 * The catalogue filters the Provider Discovery view lets a visitor set.
 *
 * This lives beside `buildUniverse` rather than inside the view so the exact
 * same predicate is exercised by the unit tests and by the interface. An empty
 * query and no class means "everything", never "nothing".
 */
export function filterProviders(snapshot: UniverseSnapshot, filters: {
  query?: string;
  offerClass?: FreeOfferClass | 'ALL';
  apiIncluded?: boolean;
  noCard?: boolean;
}): CatalogProvider[] {
  const query = (filters.query ?? '').trim().toLowerCase();
  const offerClass = filters.offerClass && filters.offerClass !== 'ALL' ? filters.offerClass : null;
  return snapshot.providers.filter((provider) => {
    if (query.length > 0 && !`${provider.name} ${provider.tagline} ${provider.id}`.toLowerCase().includes(query)) return false;
    if (offerClass && !provider.offers.some((offer) => offer.classification === offerClass)) return false;
    if (filters.apiIncluded && !provider.offers.some((offer) => offer.apiIncluded === true)) return false;
    if (filters.noCard && !provider.offers.some((offer) => offer.cardRequired === false)) return false;
    return true;
  });
}
