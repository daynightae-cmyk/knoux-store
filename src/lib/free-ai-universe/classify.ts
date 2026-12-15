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
 * Whether an offer may be shown with a free class at all.
 *
 * This is the display downgrade, and it is deliberately the weakest rule: an
 * offer with no source, or with a source that is explicitly UNVERIFIED, is not
 * shown as free. A CURATED_REVIEW_REQUIRED or STALE source still names a real
 * claim, and the class stays visible next to its verification chip — but it is
 * NOT confirmed, which is what `isConfirmedFree` answers and what every count
 * and metric must use.
 */
export function effectiveClassification(offer: FreeOffer): FreeOfferClass {
  if (!isFreeClaim(offer.classification)) return offer.classification;
  if (offer.evidence.length === 0) return 'UNKNOWN';
  const weakest = weakestVerification(offer.evidence.map((record) => record.status));
  if (weakest === 'UNVERIFIED') return 'UNKNOWN';
  return offer.classification;
}

/** The weakest verification state the offer's own evidence supports. */
export function offerVerification(offer: FreeOffer): VerificationState {
  return weakestVerification(offer.evidence.map((record) => record.status));
}

/**
 * Whether an offer is CONFIRMED free.
 *
 * A positive class backed only by CURATED_REVIEW_REQUIRED or STALE evidence is
 * a claim awaiting review, not a confirmed fact. Counting it as free is how
 * "cited" silently becomes "verified" without anyone re-checking the source —
 * the exact substitution this catalogue must not make.
 */
export function isConfirmedFree(offer: FreeOffer): boolean {
  return isFreeClaim(offer.classification) && offerVerification(offer) === 'VERIFIED';
}

/**
 * Whether the offer carries a positive free claim at all, verified or not.
 *
 * This is what a view may select and display, as long as the verification chip
 * travels with it. It is never the predicate behind a "confirmed"/"known"
 * count.
 */
export function hasFreeClaim(offer: FreeOffer): boolean {
  return isFreeClaim(offer.classification) && offer.evidence.length > 0 && effectiveClassification(offer) !== 'UNKNOWN';
}

const VERIFICATION_ORDER: VerificationState[] = ['UNVERIFIED', 'STALE', 'CURATED_REVIEW_REQUIRED', 'VERIFIED'];

export function weakestVerification(states: VerificationState[]): VerificationState {
  if (states.length === 0) return 'UNVERIFIED';
  let index = VERIFICATION_ORDER.length - 1;
  for (const state of states) index = Math.min(index, VERIFICATION_ORDER.indexOf(state));
  return VERIFICATION_ORDER[Math.max(0, index)];
}

const CONFIDENCE_ORDER: Confidence[] = ['UNKNOWN', 'LOW', 'MEDIUM', 'HIGH'];

/**
 * The best confidence any single source gives this offer.
 *
 * Free offers in the universe routinely carry several evidence rows at
 * different confidence levels, and the interface has to state one number per
 * offer. The weakest status is reported separately by `weakestVerification`;
 * this is deliberately the strongest confidence the catalogue can point at, and
 * it never upgrades an offer that has no source at all.
 */
export function offerConfidence(offer: FreeOffer): Confidence {
  if (offer.evidence.length === 0) return 'UNKNOWN';
  let index = 0;
  for (const record of offer.evidence) index = Math.max(index, CONFIDENCE_ORDER.indexOf(record.confidence));
  return CONFIDENCE_ORDER[index];
}

/**
 * The confidence the whole offer set resolves to.
 *
 * A provider whose free terms rest on a single unexamined source should not
 * read the same as one backed by an official page. Collapsing the offers to
 * their strongest confidence is what the provider card and the source column
 * display, so the same function has to be the one that decides it here.
 */
export function strongestConfidence(offers: FreeOffer[]): Confidence {
  if (offers.length === 0) return 'UNKNOWN';
  let best: Confidence = 'UNKNOWN';
  for (const offer of offers) {
    const value = offerConfidence(offer);
    if (CONFIDENCE_ORDER.indexOf(value) > CONFIDENCE_ORDER.indexOf(best)) best = value;
  }
  return best;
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

/**
 * The trial state the interface may show for one offer.
 *
 * Three answers, and they are different facts:
 *
 *   - `STARTABLE` — the terms start a countdown on activation and the user has
 *     not started it. This is the only state that may offer an "activate"
 *     control.
 *   - `ACTIVE` with a day count — a real activation exists and the countdown is
 *     derived from the user's own timestamp.
 *   - `NOT_APPLICABLE` — the offer is not a trial, or its terms derive no expiry
 *     from activation. Nothing is shown, because there is nothing to count.
 */
export type TrialState =
  | { kind: 'STARTABLE' }
  | { kind: 'ACTIVE'; expiry: string; daysRemaining: number }
  | { kind: 'NOT_APPLICABLE' };

export function trialState(
  offer: FreeOffer,
  activation: { activatedAt: string } | null,
  now = new Date(),
): TrialState {
  const startable =
    offer.classification === 'TIME_LIMITED_TRIAL' &&
    offer.trialStartSemantics === 'ACTIVATION' &&
    offer.trialDurationDays != null &&
    offer.trialDurationDays > 0;
  if (!startable) return { kind: 'NOT_APPLICABLE' };
  if (!activation) return { kind: 'STARTABLE' };
  const expiry = trialExpiry(offer, activation);
  if (!expiry) return { kind: 'NOT_APPLICABLE' };
  return { kind: 'ACTIVE', expiry, daysRemaining: trialDaysRemaining(offer, activation, now) ?? 0 };
}

/** Region strings are free-form keys derived from geo facts; normalise them. */
export function normalizeRegion(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}
