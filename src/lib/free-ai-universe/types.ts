/**
 * KNOUX FREE AI UNIVERSE — domain contracts.
 *
 * These types are the single source of truth for free-offer truth. They are
 * deliberately narrower than a provider registry: a record here never invents
 * a quota, a price, a location or a "free" claim. A value that was not
 * substantiated stays `null` (unknown), never `0` and never `false`.
 */

export const FREE_OFFER_CLASSES = [
  'FREE_FOREVER',
  'FREE_TIER',
  'TIME_LIMITED_TRIAL',
  'PROMOTIONAL_CREDITS',
  'OPEN_SOURCE_SELF_HOSTED',
  'COMMUNITY_HOSTED',
  'PAID_ONLY',
  'UNKNOWN',
] as const;

export type FreeOfferClass = (typeof FREE_OFFER_CLASSES)[number];

/**
 * How much trust a record carries. Anything not independently re-verified in
 * this run is not `VERIFIED`.
 */
export const VERIFICATION_STATES = ['VERIFIED', 'CURATED_REVIEW_REQUIRED', 'STALE', 'UNVERIFIED'] as const;
export type VerificationState = (typeof VERIFICATION_STATES)[number];

export const EVIDENCE_SOURCE_TYPES = [
  'OFFICIAL_PRICING_PAGE',
  'OFFICIAL_DOCS',
  'OFFICIAL_API',
  'OFFICIAL_REPOSITORY',
  'PUBLIC_REGISTRY',
  'CURATED_SOURCE_RECORD',
] as const;
export type EvidenceSourceType = (typeof EVIDENCE_SOURCE_TYPES)[number];

export const CONFIDENCE_LEVELS = ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'] as const;
export type Confidence = (typeof CONFIDENCE_LEVELS)[number];

export type EvidenceRecord = {
  id: string;
  /** The exact claim this evidence substantiates. */
  claim: string;
  sourceUrl: string;
  sourceType: EvidenceSourceType;
  checkedAt: string;
  /** Content hash or published version when the source exposes one. */
  sourceVersion: string | null;
  /** Reviewer or extractor identity. `KNOUX_CURATION` for owner-reviewed records. */
  capturedBy: string;
  confidence: Confidence;
  status: VerificationState;
};

/**
 * A free plan scoped to one provider (and optionally one upstream model).
 *
 * `null` means "not substantiated". It never means "none" or "free".
 */
export type FreeOffer = {
  id: string;
  providerId: string;
  modelId: string | null;
  classification: FreeOfferClass;
  /** Model access is distinct from platform-wide free access. */
  accessScope: 'MODEL_ACCESS' | 'PLATFORM_WIDE' | 'CREDITS' | 'SELF_HOSTED';
  apiIncluded: boolean | null;
  cardRequired: boolean | null;
  billingActivationRequired: boolean | null;
  requestsPerMinute: number | null;
  requestsPerDay: number | null;
  requestsPerMonth: number | null;
  tokenQuota: number | null;
  quotaResetWindow: string | null;
  creditsGranted: number | null;
  creditsCurrency: string | null;
  maxContextTokens: number | null;
  maxOutputTokens: number | null;
  /** `USER_ACTIVATED` means the N-day clock starts when the user activates it. */
  trialDurationDays: number | null;
  trialStartSemantics: 'REGISTRATION' | 'ACTIVATION' | 'FIXED_DATE' | null;
  eligibility: { regions: string[]; accountTypes: string[] };
  summary: string;
  evidence: EvidenceRecord[];
};

export const GEO_FACT_TYPES = [
  'HEADQUARTERS',
  'SUPPORTED_REGION',
  'PROVIDER_DECLARED_HOSTING_REGION',
  'VERIFIED_INFRASTRUCTURE_LOCATION',
] as const;
export type GeoFactType = (typeof GEO_FACT_TYPES)[number];

/**
 * A geographic fact. The `type` is load-bearing: a headquarters pin must never
 * be presented as an inference location.
 */
export type ProviderGeoFact = {
  id: string;
  providerId: string;
  type: GeoFactType;
  label: string;
  countryCode: string | null;
  region: string | null;
  latitude: number | null;
  longitude: number | null;
  sourceUrl: string;
  checkedAt: string;
  verification: VerificationState;
};

export type CatalogProvider = {
  id: string;
  name: string;
  providerType: 'DIRECT_INFERENCE' | 'GATEWAY' | 'LOCAL_RUNTIME' | 'HOSTED_AGENT' | 'OTHER';
  hosting: 'CLOUD' | 'GATEWAY' | 'LOCAL' | 'HYBRID';
  tagline: string;
  websiteUrl: string | null;
  docsUrl: string | null;
  keysUrl: string | null;
  authMethods: string[];
  /** Whether the existing canonical adapter registry already has this provider. */
  registeredAdapter: boolean;
  offers: FreeOffer[];
  geo: ProviderGeoFact[];
};

export type UniverseMetrics = {
  providers: number;
  offers: number;
  knownFreeProviders: number;
  freeModels: number;
  reviewRequired: number;
  regions: number;
};

export type UniverseSnapshot = {
  generatedAt: string;
  /** Where the catalogue was assembled from. */
  source: 'CURATED_CATALOG' | 'DATABASE';
  providers: CatalogProvider[];
  metrics: UniverseMetrics;
  regionRollup: Array<{ region: string; providers: number; offers: number }>;
  models: UniverseModel[];
};

export type UniverseModel = {
  providerId: string;
  providerName: string;
  modelId: string;
  displayName: string;
  classification: FreeOfferClass;
  offerId: string;
  apiIncluded: boolean | null;
  contextWindow: number | null;
  /** STATIC metadata is never live generation. */
  availability: 'CATALOG_ONLY' | 'DISCOVERED' | 'CONNECTED' | 'UNKNOWN';
  verification: VerificationState;
  capabilities: string[];
};
