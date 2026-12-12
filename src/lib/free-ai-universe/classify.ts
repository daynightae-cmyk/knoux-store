import {
  type Confidence,
  type FreeOffer,
  type FreeOfferClass,
  type VerificationState,
} from './types';

export type OfferClassMeta = {
  label: string;
  short: string;
  tone: 'green' | 'amber' | 'violet' | 'red' | 'neutral';
  /** A claim in this class always requires a source before it may be shown. */
  requiresEvidence: boolean;
};

export const OFFER_CLASS_META: Record<FreeOfferClass, OfferClassMeta> = {
  FREE_FOREVER: { label: 'Free forever', short: 'Forever', tone: 'green', requiresEvidence: true },
  FREE_TIER: { label: 'Free tier', short: 'Free tier', tone: 'green', requiresEvidence: true },
  TIME_LIMITED_TRIAL: { label: 'Time-limited trial', short: 'Trial', tone: 'amber', requiresEvidence: true },
  PROMOTIONAL_CREDITS: { label: 'Promotional credits', short: 'Credits', tone: 'violet', requiresEvidence: true },
  OPEN_SOURCE_SELF_HOSTED: { label: 'Open source / self-hosted', short: 'Self-hosted', tone: 'violet', requiresEvidence: true },
  COMMUNITY_HOSTED: { label: 'Community hosted', short: 'Community', tone: 'violet', requiresEvidence: true },
  PAID_ONLY: { label: 'Paid only', short: 'Paid', tone: 'neutral', requiresEvidence: false },
  UNKNOWN: { label: 'Unknown', short: 'Unknown', tone: 'neutral', requiresEvidence: false },
};

export type VerificationMeta = { label: string; tone: 'green' | 'amber' | 'red' | 'neutral' };

export const VERIFICATION_META: Record<VerificationState, VerificationMeta> = {
  VERIFIED: { label: 'Verified', tone: 'green' },
  CURATED_REVIEW_REQUIRED: { label: 'Curated · review required', tone: 'amber' },
  STALE: { label: 'Stale', tone: 'amber' },
  UNVERIFIED: { label: 'Unverified', tone: 'red' },
};

/**
 * A classification is only "claimed" when it says something positive about
 * free access. PAID_ONLY and UNKNOWN make no free claim and need no source.
 */
export function isFreeClaim(classification: FreeOfferClass): boolean {
  return classification !== 'PAID_ONLY' && classification !== 'UNKNOWN';
}

/**
 * Whether an offer is allowed to appear as confirmed free.
 *
 * The rule the product must never break: a positive free classification without
 * at least one evidence source is downgraded to UNKNOWN rather than shown.
 */
export function effectiveClassification(offer: FreeOffer): FreeOfferClass {
  if (!isFreeClaim(offer.classification)) return offer.classification;
  if (offer.evidence.length === 0) return 'UNKNOWN';
  const weakest = weakestVerification(offer.evidence.map((record) => record.status));
  if (weakest === 'UNVERIFIED') return 'UNKNOWN';
  return offer.classification;
}

const VERIFICATION_ORDER: VerificationState[] = ['UNVERIFIED', 'STALE', 'CURATED_REVIEW_REQUIRED', 'VERIFIED'];

export function weakestVerification(states: VerificationState[]): VerificationState {
  if (states.length === 0) return 'UNVERIFIED';
  let index = VERIFICATION_ORDER.length - 1;
  for (const state of states) index = Math.min(index, VERIFICATION_ORDER.indexOf(state));
  return VERIFICATION_ORDER[Math.max(0, index)];
}

const CONFIDENCE_ORDER: Confidence[] = ['UNKNOWN', 'LOW', 'MEDIUM', 'HIGH'];

export function offerConfidence(offer: FreeOffer): Confidence {
  if (offer.evidence.length === 0) return 'UNKNOWN';
  let index = 0;
  for (const record of offer.evidence) index = Math.max(index, CONFIDENCE_ORDER.indexOf(record.confidence));
  return CONFIDENCE_ORDER[index];
}

/**
 * Per-user trial expiry. A user-started N-day offer derives its expiry from the
 * user's own activation timestamp; a fixed-date offer uses the published date.
 * Returns null when the terms do not support a derived expiry.
 */
export function trialExpiry(offer: FreeOffer, activation: { activatedAt: string } | null): string | null {
  if (offer.classification !== 'TIME_LIMITED_TRIAL') return null;
  if (offer.trialDurationDays == null || offer.trialDurationDays <= 0) return null;
  if (offer.trialStartSemantics === 'ACTIVATION') {
    if (!activation) return null;
    const start = Date.parse(activation.activatedAt);
    if (Number.isNaN(start)) return null;
    return new Date(start + offer.trialDurationDays * 86_400_000).toISOString();
  }
  return null;
}

export function trialDaysRemaining(offer: FreeOffer, activation: { activatedAt: string } | null, now = new Date()): number | null {
  const expiry = trialExpiry(offer, activation);
  if (!expiry) return null;
  const remaining = Date.parse(expiry) - now.getTime();
  if (Number.isNaN(remaining)) return null;
  return Math.max(0, Math.ceil(remaining / 86_400_000));
}

/** Region strings are free-form keys derived from geo facts; normalise them. */
export function normalizeRegion(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}
