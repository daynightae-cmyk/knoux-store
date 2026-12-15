import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadTypeScript } from './load.mjs';
import { codeOnly, root } from './helpers.mjs';

const {
  effectiveClassification, weakestVerification, offerConfidence, trialExpiry, trialDaysRemaining, isFreeClaim, normalizeRegion,
  isConfirmedFree, hasFreeClaim, offerVerification,
} = await loadTypeScript('../src/lib/free-ai-universe/classify.ts');
const { buildUniverse, filterProviders, providerDetail, isPositiveFree } = await loadTypeScript('../src/lib/free-ai-universe/service.ts');
const { curatedProviders } = await loadTypeScript('../src/lib/free-ai-universe/catalog.ts');

const evidence = (status) => [{ id: 'e1', claim: 'c', sourceUrl: 'https://example.com', sourceType: 'OFFICIAL_DOCS', checkedAt: '2026-12-13', sourceVersion: null, capturedBy: 'KNOUX_CURATION', confidence: 'MEDIUM', status }];
const offer = (patch) => ({
  id: 'o', providerId: 'p', modelId: null, classification: 'FREE_TIER', accessScope: 'MODEL_ACCESS',
  apiIncluded: true, cardRequired: null, billingActivationRequired: null,
  requestsPerMinute: null, requestsPerDay: null, requestsPerMonth: null, tokenQuota: null, quotaResetWindow: null,
  creditsGranted: null, creditsCurrency: null, maxContextTokens: null, maxOutputTokens: null,
  trialDurationDays: null, trialStartSemantics: null, eligibility: { regions: [], accountTypes: [] },
  summary: '', evidence: evidence('CURATED_REVIEW_REQUIRED'), ...patch,
});

test('a positive free claim without any evidence is downgraded to UNKNOWN', () => {
  assert.equal(effectiveClassification(offer({ evidence: [] })), 'UNKNOWN');
  assert.equal(effectiveClassification(offer({ evidence: evidence('UNVERIFIED') })), 'UNKNOWN');
  assert.equal(effectiveClassification(offer({ evidence: evidence('CURATED_REVIEW_REQUIRED') })), 'FREE_TIER');
  assert.equal(effectiveClassification(offer({ evidence: evidence('VERIFIED') })), 'FREE_TIER');
});

test('a non-free classification is not altered by the evidence rule', () => {
  assert.equal(effectiveClassification(offer({ classification: 'PAID_ONLY', evidence: [] })), 'PAID_ONLY');
  assert.equal(effectiveClassification(offer({ classification: 'UNKNOWN', evidence: [] })), 'UNKNOWN');
  assert.equal(isFreeClaim('PAID_ONLY'), false);
  assert.equal(isFreeClaim('FREE_FOREVER'), true);
});

test('weakest verification dominates the combined evidence set', () => {
  assert.equal(weakestVerification(['VERIFIED', 'UNVERIFIED']), 'UNVERIFIED');
  assert.equal(weakestVerification(['VERIFIED', 'CURATED_REVIEW_REQUIRED']), 'CURATED_REVIEW_REQUIRED');
  assert.equal(weakestVerification(['VERIFIED']), 'VERIFIED');
  assert.equal(weakestVerification([]), 'UNVERIFIED');
});

test('a claim under review is displayed but never counted as confirmed free', () => {
  const curated = offer({ evidence: evidence('CURATED_REVIEW_REQUIRED') });
  const stale = offer({ evidence: evidence('STALE') });
  const verified = offer({ evidence: evidence('VERIFIED') });

  assert.equal(offerVerification(curated), 'CURATED_REVIEW_REQUIRED');
  assert.equal(effectiveClassification(curated), 'FREE_TIER', 'the class still names a real claim');
  assert.equal(hasFreeClaim(curated), true);
  assert.equal(isConfirmedFree(curated), false);
  assert.equal(isPositiveFree(curated), false, 'a review-required offer is not counted as free');

  assert.equal(hasFreeClaim(stale), true);
  assert.equal(isConfirmedFree(stale), false);
  assert.equal(isPositiveFree(stale), false, 'a stale offer is not counted as free');

  assert.equal(isConfirmedFree(verified), true);
  assert.equal(isPositiveFree(verified), true);

  // Two sources only confirm the offer when BOTH are verified.
  assert.equal(isConfirmedFree(offer({ evidence: [...evidence('VERIFIED'), { ...evidence('STALE')[0], id: 'e2' }] })), false);
});

test('unstated plan facts stay null instead of inheriting a friendly default', () => {
  const gemini = curatedProviders.find((provider) => provider.id === 'gemini');
  assert.equal(gemini.offers[0].apiIncluded, null);
  assert.equal(gemini.offers[0].cardRequired, null);
  assert.equal(gemini.offers[0].billingActivationRequired, null);
});

test('adapter registration is read from the canonical registry, not the catalogue flag', () => {
  const withoutRegistry = buildUniverse({ generatedAt: '2026-12-13T00:00:00.000Z' });
  assert.ok(withoutRegistry.providers.every((provider) => provider.registeredAdapter === false), 'no registry list means not proven');

  const withRegistry = buildUniverse({ adapterIds: ['openai', 'groq'], generatedAt: '2026-12-13T00:00:00.000Z' });
  assert.equal(withRegistry.providers.find((provider) => provider.id === 'openai')?.registeredAdapter, true);
  assert.equal(withRegistry.providers.find((provider) => provider.id === 'groq')?.registeredAdapter, true);
  const together = withRegistry.providers.find((provider) => provider.id === 'together');
  if (together) assert.equal(together.registeredAdapter, false);
});

test('offer confidence is the strongest captured confidence', () => {
  assert.equal(offerConfidence(offer({ evidence: [] })), 'UNKNOWN');
  assert.equal(offerConfidence(offer({ evidence: [{ ...evidence('VERIFIED')[0], confidence: 'LOW' }, { ...evidence('VERIFIED')[0], id: 'e2', confidence: 'HIGH' }] })), 'HIGH');
});

test('a user-activated trial derives expiry from the user activation, never a fixed date', () => {
  const activationOffer = offer({ classification: 'TIME_LIMITED_TRIAL', trialDurationDays: 14, trialStartSemantics: 'ACTIVATION' });
  assert.equal(trialExpiry(activationOffer, null), null);
  assert.equal(trialExpiry(activationOffer, { activatedAt: '2026-12-13T00:00:00.000Z' }), '2026-12-27T00:00:00.000Z');
  assert.equal(trialDaysRemaining(activationOffer, { activatedAt: '2026-12-13T00:00:00.000Z' }, new Date('2026-12-20T00:00:00.000Z')), 7);
  assert.equal(trialExpiry(offer({ classification: 'FREE_TIER', trialDurationDays: 14, trialStartSemantics: 'ACTIVATION' }), { activatedAt: '2026-12-13T00:00:00.000Z' }), null);
  assert.equal(trialExpiry(offer({ classification: 'TIME_LIMITED_TRIAL', trialStartSemantics: 'FIXED_DATE' }), { activatedAt: '2026-12-13T00:00:00.000Z' }), null);
});

test('region normalisation keeps unknown empty rather than inventing a value', () => {
  assert.equal(normalizeRegion(null), null);
  assert.equal(normalizeRegion('   '), null);
  assert.equal(normalizeRegion(' Europe '), 'Europe');
});

test('the curated catalogue never states a positive free claim without a source', () => {
  for (const provider of curatedProviders) {
    for (const entry of provider.offers) {
      if (!isFreeClaim(entry.classification)) continue;
      assert.ok(entry.evidence.length >= 1, `${provider.id}/${entry.id} claims free access with no evidence`);
      for (const record of entry.evidence) {
        assert.ok(/^https:\/\//.test(record.sourceUrl), `${entry.id} evidence is not an https source`);
      }
    }
  }
});

test('the curated catalogue keeps paid-only and unknown classifications separate', () => {
  const openai = curatedProviders.find((provider) => provider.id === 'openai');
  const deepseek = curatedProviders.find((provider) => provider.id === 'deepseek');
  assert.equal(openai.offers[0].classification, 'PAID_ONLY');
  assert.equal(deepseek.offers.find((entry) => entry.accessScope === 'MODEL_ACCESS').classification, 'PAID_ONLY');
  // Open weights are self-hosted, not a free hosted API.
  assert.equal(deepseek.offers.find((entry) => entry.accessScope === 'SELF_HOSTED').classification, 'OPEN_SOURCE_SELF_HOSTED');
});

test('no curated numeric quota is fabricated as zero', () => {
  for (const provider of curatedProviders) {
    for (const entry of provider.offers) {
      for (const field of ['requestsPerMinute', 'requestsPerDay', 'requestsPerMonth', 'tokenQuota', 'creditsGranted', 'maxContextTokens', 'maxOutputTokens']) {
        const value = entry[field];
        assert.ok(value === null || value > 0, `${entry.id}.${field} must be null (unknown) or positive, never zero`);
      }
    }
  }
});

test('headquarters without coordinates is marked unverified, never guessed', () => {
  const ollama = curatedProviders.find((provider) => provider.id === 'ollama');
  const fact = ollama.geo[0];
  assert.equal(fact.type, 'HEADQUARTERS');
  assert.equal(fact.latitude, null);
  assert.equal(fact.verification, 'UNVERIFIED');
});

test('buildUniverse derives metrics from the same records it returns', () => {
  const snapshot = buildUniverse({ generatedAt: '2026-12-13T00:00:00.000Z' });
  assert.equal(snapshot.source, 'CURATED_CATALOG');
  assert.equal(snapshot.metrics.providers, snapshot.providers.length);
  assert.equal(snapshot.metrics.offers, snapshot.providers.reduce((sum, provider) => sum + provider.offers.length, 0));
  const freeProviderIds = new Set(snapshot.providers.filter((provider) => provider.offers.some((entry) => isPositiveFree(entry))).map((provider) => provider.id));
  assert.equal(snapshot.metrics.knownFreeProviders, freeProviderIds.size);
  // Every region in the rollup maps to at least one provider.
  for (const row of snapshot.regionRollup) assert.ok(row.providers >= 1, `region ${row.region} has no provider`);
});

test('filterProviders honours class and api filters deterministically', () => {
  const snapshot = buildUniverse();
  const selfHosted = filterProviders(snapshot, { offerClass: 'OPEN_SOURCE_SELF_HOSTED' });
  assert.ok(selfHosted.length >= 2);
  assert.ok(selfHosted.every((provider) => provider.offers.some((entry) => entry.classification === 'OPEN_SOURCE_SELF_HOSTED')));
  const queried = filterProviders(snapshot, { query: 'groq' });
  assert.equal(queried.length, 1);
  assert.equal(queried[0].id, 'groq');
});

test('providerDetail returns a record or null, never a fabricated provider', () => {
  assert.equal(providerDetail('does-not-exist'), null);
  assert.equal(providerDetail('groq')?.name, 'Groq');
});

test('the universe API is rate-limited, no-store and authenticated where required', () => {
  const route = readFileSync(join(root, 'src/app/api/build/free-ai-universe/route.ts'), 'utf8');
  assert.match(route, /rateLimit/);
  assert.match(route, /no-store/);
  assert.match(route, /resolveBuildOwnerId/);
  assert.match(codeOnly(route), /buildUniverse/);
  const detail = readFileSync(join(root, 'src/app/api/build/free-ai-universe/providers/[providerId]/route.ts'), 'utf8');
  assert.match(detail, /providerDetail/);
  assert.match(detail, /status: 404/);
  assert.match(detail, /no-store/);
  const refresh = readFileSync(join(root, 'src/app/api/build/free-ai-universe/refresh/route.ts'), 'utf8');
  assert.match(refresh, /guardBuildApi/);
  assert.match(refresh, /checkRequestOrigin/);
  assert.match(refresh, /syncCatalogue/);
});

test('catalogue sync is additive and idempotent by primary key', () => {
  const repository = codeOnly(readFileSync(join(root, 'src/lib/free-ai-universe/repository.ts'), 'utf8'));
  assert.match(repository, /upsert/);
  assert.match(repository, /onConflict/);
  assert.doesNotMatch(repository, /\.delete\(\)/);
});

test('the migration is additive and enables row level security on user tables', () => {
  const sql = readFileSync(join(root, 'supabase/migrations/20261213120000_free_ai_universe.sql'), 'utf8');
  for (const table of ['knoux_free_offers', 'knoux_free_offer_evidence', 'knoux_provider_geo_facts', 'knoux_user_trial_activations', 'knoux_free_ai_notifications']) {
    assert.match(sql, new RegExp(`create table public\\.${table}`));
  }
  assert.match(sql, /knoux_user_trial_activations enable row level security/);
  assert.doesNotMatch(sql, /drop table/i);
  // Must not alter the pre-existing Provider OS tables.
  assert.doesNotMatch(sql, /alter table public\.knoux_provider_(workspaces|credentials|profiles|audit)/);
});
