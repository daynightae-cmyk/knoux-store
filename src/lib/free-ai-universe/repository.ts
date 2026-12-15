import 'server-only';

import { createAdminClient } from '@/lib/supabase/admin';
import { curatedProviders } from './catalog';
import type { CatalogProvider, FreeOffer } from './types';

export type StorageState = 'AVAILABLE' | 'CONFIG_REQUIRED' | 'BLOCKED';

export type TrialActivation = { offerId: string; activatedAt: string };

export class FreeUniverseStorageError extends Error {
  constructor(readonly code: StorageState, message: string) {
    super(message);
    this.name = 'FreeUniverseStorageError';
  }
}

function admin() {
  try {
    return createAdminClient();
  } catch {
    throw new FreeUniverseStorageError('CONFIG_REQUIRED', 'Free AI Universe persistence requires a configured service role.');
  }
}

type ScanCounts = { providers: number; offers: number; evidence: number };
type AdminClient = ReturnType<typeof createAdminClient>;

function providerRowOf(provider: CatalogProvider) {
  return {
    id: provider.id, name: provider.name, provider_type: provider.providerType, hosting: provider.hosting,
    tagline: provider.tagline, website_url: provider.websiteUrl, docs_url: provider.docsUrl, keys_url: provider.keysUrl,
    auth_methods: provider.authMethods, registered_adapter: provider.registeredAdapter,
  };
}

function offerRowOf(offer: FreeOffer) {
  return {
    id: offer.id, provider_id: offer.providerId, model_id: offer.modelId, classification: offer.classification,
    access_scope: offer.accessScope, api_included: offer.apiIncluded, card_required: offer.cardRequired,
    billing_activation_required: offer.billingActivationRequired, requests_per_minute: offer.requestsPerMinute,
    requests_per_day: offer.requestsPerDay, requests_per_month: offer.requestsPerMonth, token_quota: offer.tokenQuota,
    quota_reset_window: offer.quotaResetWindow, credits_granted: offer.creditsGranted, credits_currency: offer.creditsCurrency,
    max_context_tokens: offer.maxContextTokens, max_output_tokens: offer.maxOutputTokens,
    trial_duration_days: offer.trialDurationDays, trial_start_semantics: offer.trialStartSemantics,
    summary: offer.summary, eligibility: offer.eligibility,
  };
}

function evidenceRowOf(offer: FreeOffer, record: FreeOffer['evidence'][number]) {
  return {
    id: `${offer.id}:${record.id}`, offer_id: offer.id, claim: record.claim, source_url: record.sourceUrl,
    source_type: record.sourceType, checked_at: record.checkedAt, source_version: record.sourceVersion,
    captured_by: record.capturedBy, confidence: record.confidence, status: record.status,
  };
}

function geoRowOf(fact: CatalogProvider['geo'][number]) {
  return {
    id: fact.id, provider_id: fact.providerId, fact_type: fact.type, label: fact.label,
    country_code: fact.countryCode, region: fact.region, latitude: fact.latitude, longitude: fact.longitude,
    source_url: fact.sourceUrl, checked_at: fact.checkedAt, verification: fact.verification,
  };
}

function countsOf(providers: CatalogProvider[]): ScanCounts {
  const offers = providers.flatMap((provider) => provider.offers);
  return {
    providers: providers.length,
    offers: offers.length,
    evidence: offers.reduce((total, offer) => total + offer.evidence.length, 0),
  };
}

async function upsertRows(client: AdminClient, table: string, rows: ReadonlyArray<Record<string, unknown>>) {
  if (rows.length === 0) return;
  const result = await client.from(table).upsert(rows, { onConflict: 'id' });
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
}

/** One batched upsert per table, in foreign-key order, so a scan never writes a partial parent. */
async function writeCatalogue(client: AdminClient, providers: CatalogProvider[]) {
  const offers = providers.flatMap((provider) => provider.offers);
  await upsertRows(client, 'knoux_free_catalog_providers', providers.map(providerRowOf));
  await upsertRows(client, 'knoux_free_offers', offers.map(offerRowOf));
  await upsertRows(client, 'knoux_free_offer_evidence', offers.flatMap((offer) => offer.evidence.map((record) => evidenceRowOf(offer, record))));
  await upsertRows(client, 'knoux_provider_geo_facts', providers.flatMap((provider) => provider.geo.map(geoRowOf)));
}

export type ScanRun = {
  id: string;
  source: string;
  status: string;
  started_at: string | null;
  finished_at: string | null;
  provider_count: number | null;
  offer_count: number | null;
  evidence_count: number | null;
  error: string | null;
};

/**
 * Idempotent, bounded catalogue sync.
 *
 * This upserts the curated source of truth into the additive FREE AI UNIVERSE
 * tables. It never deletes a record it did not itself write and never invents a
 * fact: the curated dataset is the only input.
 *
 * The returned scan run is the row THIS call created — not "the latest run" —
 * so a concurrent sync cannot make this response describe another run (WP-C14).
 */
export async function syncCatalogue(providers: CatalogProvider[] = curatedProviders): Promise<{ state: StorageState; counts: ScanCounts; scan: ScanRun }> {
  const client = admin();
  const counts = countsOf(providers);

  const scan = await client.from('knoux_free_ai_scan_runs').insert({ source: 'CURATED_CATALOG', status: 'RUNNING' }).select('id,started_at').single();
  if (scan.error || !scan.data) {
    throw new FreeUniverseStorageError('BLOCKED', scan.error?.message ?? 'The scan run could not be recorded.');
  }
  const scanId = String(scan.data.id);
  const startedAt = (scan.data.started_at as string | null) ?? null;

  try {
    await writeCatalogue(client, providers);
    const finishedAt = new Date().toISOString();
    const updated = await client.from('knoux_free_ai_scan_runs').update({ status: 'SUCCEEDED', finished_at: finishedAt, provider_count: counts.providers, offer_count: counts.offers, evidence_count: counts.evidence }).eq('id', scanId);
    if (updated.error) throw new FreeUniverseStorageError('BLOCKED', updated.error.message);
    return {
      state: 'AVAILABLE',
      counts,
      scan: {
        id: scanId,
        source: 'CURATED_CATALOG',
        status: 'SUCCEEDED',
        started_at: startedAt,
        finished_at: finishedAt,
        provider_count: counts.providers,
        offer_count: counts.offers,
        evidence_count: counts.evidence,
        error: null,
      },
    };
  } catch (cause) {
    await client.from('knoux_free_ai_scan_runs').update({ status: 'FAILED', finished_at: new Date().toISOString(), error: cause instanceof Error ? cause.message : 'unknown' }).eq('id', scanId);
    throw cause;
  }
}

export async function latestScanRun() {
  const client = admin();
  const result = await client.from('knoux_free_ai_scan_runs').select('id,source,status,started_at,finished_at,provider_count,offer_count,evidence_count,error').order('started_at', { ascending: false }).limit(1).maybeSingle();
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return result.data;
}

/**
 * A trial is activated only for a real offer whose terms actually derive an
 * expiry from activation. Writing an activation row for a fixed-date or
 * duration-less offer would manufacture a countdown that no source supports.
 */
export async function activateTrial(ownerId: string, offer: FreeOffer): Promise<TrialActivation> {
  if (offer.classification !== 'TIME_LIMITED_TRIAL' || offer.trialStartSemantics !== 'ACTIVATION' || !offer.trialDurationDays) {
    throw new FreeUniverseStorageError('BLOCKED', 'This offer does not start its trial on activation.');
  }
  const client = admin();
  // Insert-once. A repeated activation returns the ORIGINAL timestamp: an
  // upsert here would restart the trial clock on every submit, turning a fixed
  // trial into an unlimited one (WP-C5).
  const result = await client.rpc('knoux_free_trial_activate_once', {
    p_owner_id: ownerId,
    p_offer_id: offer.id,
    p_activated_at: new Date().toISOString(),
  });
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  const row = (result.data ?? null) as { offer_id?: string; activated_at?: string } | null;
  if (!row?.activated_at) throw new FreeUniverseStorageError('BLOCKED', 'Trial activation returned no timestamp.');
  return { offerId: String(row.offer_id ?? offer.id), activatedAt: new Date(row.activated_at).toISOString() };
}

export async function listTrialActivations(ownerId: string): Promise<TrialActivation[]> {
  const client = admin();
  const result = await client.from('knoux_user_trial_activations').select('offer_id,activated_at').eq('owner_id', ownerId);
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return (result.data ?? []).map((row) => ({ offerId: String(row.offer_id), activatedAt: new Date(row.activated_at).toISOString() }));
}

export type NotificationRow = {
  id: string;
  event: string;
  subject: string;
  body: string;
  sourceEventAt: string | null;
  readAt: string | null;
  createdAt: string;
};

export async function listNotifications(ownerId: string): Promise<NotificationRow[]> {
  const client = admin();
  const result = await client.from('knoux_free_ai_notifications').select('id,event,subject,body,source_event_at,read_at,created_at').eq('owner_id', ownerId).order('created_at', { ascending: false }).limit(50);
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return (result.data ?? []).map((row) => ({
    id: String(row.id),
    event: String(row.event),
    subject: String(row.subject),
    body: String(row.body ?? ''),
    sourceEventAt: row.source_event_at ? new Date(row.source_event_at).toISOString() : null,
    readAt: row.read_at ? new Date(row.read_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

/**
 * Record a notification for a user, ignoring duplications of the same event.
 *
 * Notifications are written by the server as a consequence of a real event (a
 * sync that changed a claim, a trial that is about to expire). Deduplicating on
 * `(owner_id, event, source_event_at)` in application code keeps a repeated
 * poll from turning one event into fifty rows.
 */
export async function recordNotification(ownerId: string, entry: {
  event: string;
  subject: string;
  body?: string;
  sourceEventAt?: string | null;
}): Promise<{ created: boolean }> {
  const client = admin();
  const existing = await client.from('knoux_free_ai_notifications').select('id').eq('owner_id', ownerId).eq('event', entry.event).eq('subject', entry.subject);
  if (existing.error) throw new FreeUniverseStorageError('BLOCKED', existing.error.message);
  if ((existing.data ?? []).length > 0) return { created: false };
  const result = await client.from('knoux_free_ai_notifications').insert({
    owner_id: ownerId,
    event: entry.event,
    subject: entry.subject,
    body: entry.body ?? '',
    source_event_at: entry.sourceEventAt ?? null,
  });
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return { created: true };
}

/** Mark every unread notification for an owner as read and report the count. */
export async function markNotificationsRead(ownerId: string): Promise<number> {
  const client = admin();
  const result = await client.from('knoux_free_ai_notifications').update({ read_at: new Date().toISOString() }).eq('owner_id', ownerId).is('read_at', null).select('id');
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return (result.data ?? []).length;
}
