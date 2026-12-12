import { curatedProviders } from './catalog';
import { effectiveClassification, normalizeRegion } from './classify';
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

export function buildUniverse(inputs: UniverseInputs = {}): UniverseSnapshot {
  const connectionByProvider = new Map((inputs.connections ?? []).map((row) => [row.providerId, row]));

  const providers: CatalogProvider[] = curatedProviders.map((provider) => ({
    ...provider,
    offers: provider.offers.map(sanitizeOffer),
    geo: [...provider.geo],
  }));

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
        verification: offer.evidence[0]?.status ?? 'UNVERIFIED',
        capabilities: offer.accessScope === 'SELF_HOSTED' ? ['self-hosted'] : ['api'],
      });
    }
  }

  const allOffers = providers.flatMap((provider) => provider.offers);
  const freeOffers = allOffers.filter((offer) => isPositiveFree(offer.classification));

  const regionMap = new Map<string, { providers: Set<string>; offers: number }>();
  for (const provider of providers) {
    for (const fact of provider.geo) {
      const region = normalizeRegion(fact.region);
      if (!region) continue;
      const row = regionMap.get(region) ?? { providers: new Set<string>(), offers: 0 };
      row.providers.add(provider.id);
      row.offers += provider.offers.filter((offer) => isPositiveFree(offer.classification)).length;
      regionMap.set(region, row);
    }
  }

  const metrics: UniverseMetrics = {
    providers: providers.length,
    offers: allOffers.length,
    knownFreeProviders: new Set(freeOffers.map((offer) => offer.providerId)).size,
    freeModels: models.filter((model) => isPositiveFree(model.classification)).length,
    reviewRequired: allOffers.filter((offer) => offer.evidence.some((record) => record.status !== 'VERIFIED')).length,
    regions: regionMap.size,
  };

  return {
    generatedAt: inputs.generatedAt ?? new Date().toISOString(),
    source: 'CURATED_CATALOG',
    providers,
    metrics,
    regionRollup: [...regionMap.entries()].map(([region, row]) => ({ region, providers: row.providers.size, offers: row.offers })).sort((a, b) => a.region.localeCompare(b.region)),
    models,
  };
}

export function isPositiveFree(classification: FreeOfferClass): boolean {
  return classification !== 'PAID_ONLY' && classification !== 'UNKNOWN';
}

/** Provider detail assembled from the same source of truth as the list. */
export function providerDetail(providerId: string, inputs: UniverseInputs = {}): CatalogProvider | null {
  const snapshot = buildUniverse(inputs);
  return snapshot.providers.find((provider) => provider.id === providerId) ?? null;
}

export function filterProviders(snapshot: UniverseSnapshot, filters: {
  query?: string;
  offerClass?: FreeOfferClass;
  registrationRequired?: boolean;
  apiIncluded?: boolean;
}): CatalogProvider[] {
  const query = (filters.query ?? '').trim().toLowerCase();
  return snapshot.providers.filter((provider) => {
    if (query.length > 0 && !`${provider.name} ${provider.tagline} ${provider.id}`.toLowerCase().includes(query)) return false;
    if (filters.offerClass && !provider.offers.some((offer) => offer.classification === filters.offerClass)) return false;
    if (filters.apiIncluded && !provider.offers.some((offer) => offer.apiIncluded === true)) return false;
    return true;
  });
}
