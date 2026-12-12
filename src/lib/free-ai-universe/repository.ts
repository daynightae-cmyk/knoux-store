import 'server-only';

import { createAdminClient } from '@/lib/supabase/admin';
import { curatedProviders } from './catalog';
import type { CatalogProvider } from './types';

export type StorageState = 'AVAILABLE' | 'CONFIG_REQUIRED' | 'BLOCKED';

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

/**
 * Idempotent, bounded catalogue sync.
 *
 * This upserts the curated source of truth into the additive FREE AI UNIVERSE
 * tables. It never deletes a record it did not itself write and never invents a
 * fact: the curated dataset is the only input.
 */
export async function syncCatalogue(providers: CatalogProvider[] = curatedProviders): Promise<{ state: StorageState; counts: ScanCounts }> {
  const client = admin();
  const counts: ScanCounts = { providers: 0, offers: 0, evidence: 0 };

  const scan = await client.from('knoux_free_ai_scan_runs').insert({ source: 'CURATED_CATALOG', status: 'RUNNING' }).select('id').single();
  const scanId = scan.data?.id ?? null;

  try {
    for (const provider of providers) {
      const providerRow = {
        id: provider.id, name: provider.name, provider_type: provider.providerType, hosting: provider.hosting,
        tagline: provider.tagline, website_url: provider.websiteUrl, docs_url: provider.docsUrl, keys_url: provider.keysUrl,
        auth_methods: provider.authMethods, registered_adapter: provider.registeredAdapter,
      };
      const providerResult = await client.from('knoux_free_catalog_providers').upsert(providerRow, { onConflict: 'id' });
      if (providerResult.error) throw new FreeUniverseStorageError('BLOCKED', providerResult.error.message);
      counts.providers += 1;

      for (const offer of provider.offers) {
        const offerRow = {
          id: offer.id, provider_id: offer.providerId, model_id: offer.modelId, classification: offer.classification,
          access_scope: offer.accessScope, api_included: offer.apiIncluded, card_required: offer.cardRequired,
          billing_activation_required: offer.billingActivationRequired, requests_per_minute: offer.requestsPerMinute,
          requests_per_day: offer.requestsPerDay, requests_per_month: offer.requestsPerMonth, token_quota: offer.tokenQuota,
          quota_reset_window: offer.quotaResetWindow, credits_granted: offer.creditsGranted, credits_currency: offer.creditsCurrency,
          max_context_tokens: offer.maxContextTokens, max_output_tokens: offer.maxOutputTokens,
          trial_duration_days: offer.trialDurationDays, trial_start_semantics: offer.trialStartSemantics,
          summary: offer.summary, eligibility: offer.eligibility,
        };
        const offerResult = await client.from('knoux_free_offers').upsert(offerRow, { onConflict: 'id' });
        if (offerResult.error) throw new FreeUniverseStorageError('BLOCKED', offerResult.error.message);
        counts.offers += 1;

        for (const record of offer.evidence) {
          const evidenceRow = {
            id: `${offer.id}:${record.id}`, offer_id: offer.id, claim: record.claim, source_url: record.sourceUrl,
            source_type: record.sourceType, checked_at: record.checkedAt, source_version: record.sourceVersion,
            captured_by: record.capturedBy, confidence: record.confidence, status: record.status,
          };
          const evidenceResult = await client.from('knoux_free_offer_evidence').upsert(evidenceRow, { onConflict: 'id' });
          if (evidenceResult.error) throw new FreeUniverseStorageError('BLOCKED', evidenceResult.error.message);
          counts.evidence += 1;
        }
      }

      for (const fact of provider.geo) {
        const geoRow = {
          id: fact.id, provider_id: fact.providerId, fact_type: fact.type, label: fact.label,
          country_code: fact.countryCode, region: fact.region, latitude: fact.latitude, longitude: fact.longitude,
          source_url: fact.sourceUrl, checked_at: fact.checkedAt, verification: fact.verification,
        };
        const geoResult = await client.from('knoux_provider_geo_facts').upsert(geoRow, { onConflict: 'id' });
        if (geoResult.error) throw new FreeUniverseStorageError('BLOCKED', geoResult.error.message);
      }
    }

    if (scanId) {
      await client.from('knoux_free_ai_scan_runs').update({ status: 'SUCCEEDED', finished_at: new Date().toISOString(), provider_count: counts.providers, offer_count: counts.offers, evidence_count: counts.evidence }).eq('id', scanId);
    }
    return { state: 'AVAILABLE', counts };
  } catch (cause) {
    if (scanId) {
      await client.from('knoux_free_ai_scan_runs').update({ status: 'FAILED', finished_at: new Date().toISOString(), error: cause instanceof Error ? cause.message : 'unknown' }).eq('id', scanId);
    }
    throw cause;
  }
}

export async function latestScanRun() {
  const client = admin();
  const result = await client.from('knoux_free_ai_scan_runs').select('id,source,status,started_at,finished_at,provider_count,offer_count,evidence_count,error').order('started_at', { ascending: false }).limit(1).maybeSingle();
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return result.data;
}

export async function activateTrial(ownerId: string, offerId: string) {
  const client = admin();
  const result = await client.from('knoux_user_trial_activations').upsert({ owner_id: ownerId, offer_id: offerId, activated_at: new Date().toISOString() }, { onConflict: 'owner_id,offer_id' }).select('offer_id,activated_at').single();
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return result.data;
}

export async function listTrialActivations(ownerId: string) {
  const client = admin();
  const result = await client.from('knoux_user_trial_activations').select('offer_id,activated_at').eq('owner_id', ownerId);
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return result.data ?? [];
}

export async function listNotifications(ownerId: string) {
  const client = admin();
  const result = await client.from('knoux_free_ai_notifications').select('id,event,subject,body,source_event_at,read_at,created_at').eq('owner_id', ownerId).order('created_at', { ascending: false }).limit(50);
  if (result.error) throw new FreeUniverseStorageError('BLOCKED', result.error.message);
  return result.data ?? [];
}
