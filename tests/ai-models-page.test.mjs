/**
 * The model discovery page — contracts.
 *
 * The page publishes what the providers publish. That is its job, and it is
 * why it shows every model the catalogue names. But two facts have to survive
 * that generosity:
 *
 *   1. a model a build may choose and a model the catalogue merely names are
 *      different facts, and every card says which is which before anybody is
 *      refused by trying;
 *   2. a provider that answered "no" is a refusal with a reason, never an
 *      empty catalogue that sends the operator to the wrong place.
 *
 * And one transport detail must not leak into the reading: a catalogue served
 * from the cache is still a live catalogue. The header reports live providers
 * (LIVE and CACHED_LIVE) and shows the cached subset as its own labelled chip
 * instead of adding it a second time.
 *
 * R3 restructure: the page is a compact header (kicker, h1, stat chips, one
 * amber action) over a paginated grid of model cards — the old scrolling table
 * is gone. These contracts follow the cards.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'path';
import { root } from './helpers.mjs';

const page = readFileSync(join(root, 'src/components/build/ai/AiModelsPage.tsx'), 'utf8');
const css = readFileSync(join(root, 'src/components/build/ai/model-discovery.module.css'), 'utf8');

test('the page says which models a build may actually choose', () => {
  // The rule is the one the pickers use, so the cards and the picker can
  // never disagree about what "buildable" means.
  assert.match(page, /const buildable = \(model: NormalizedModel\) =>/);
  assert.match(page, /model\.modalities\.text/);
  assert.match(page, /model\.lifecycle !== "deprecated"/);
  assert.match(page, /model\.catalog\?\.buildEligible !== false/);
  // Every card carries it, and the stylesheet distinguishes the two answers.
  assert.match(page, /data-buildable=\{isBuildable\}/);
  assert.match(page, /not buildable/);
  assert.match(css, /\.card\[data-buildable='false'\]/);
});

test('the header counts the buildable models, not only the published ones', () => {
  assert.match(page, /const buildableCount = models\.filter\(buildable\)\.length/);
  assert.match(page, /\{buildableCount\.toLocaleString\(\)\}<\/b> buildable/);
});

test('the header does not count the cached providers twice', () => {
  // A cached catalogue is a live catalogue, so it is already inside the live
  // count. The cached subset is shown as its own chip, never added again.
  assert.match(page, /const liveProviders = data\.filter\(\(entry\) => \(entry\.source === "LIVE" \|\| entry\.source === "CACHED_LIVE"\) && entry\.models\.length\)\.length;/);
  assert.match(page, /const cachedProviders = data\.filter\(\(entry\) => entry\.source === "CACHED_LIVE" && entry\.models\.length\)\.length;/);
  assert.match(page, /\{cachedProviders\}<\/b> cached/);
  assert.match(page, /\{liveProviders\}<\/b> live/);
  assert.doesNotMatch(page, /liveProviders \+ cachedProviders/);
});

test('a cached live catalogue is still a live catalogue', () => {
  // The cache holds a live reading for its lifetime. Reporting it as "not
  // live" would be a statement about the transport dressed as a statement
  // about the provider.
  assert.match(page, /entry\.source === "LIVE" \|\| entry\.source === "CACHED_LIVE"/);
});

test('a refusal is published as a refusal', () => {
  assert.match(page, /const refusals = data\.filter\(\(entry\) => entry\.error\)/);
  assert.match(page, /Refused discovery/);
  assert.match(page, /entry\.error\?\.safeMessage \|\| entry\.error\?\.message/);
  // And the empty state names the refusal rather than the absence of models.
  assert.match(page, /provider\$\{refusals\.length > 1 \? "s" : ""\} refused discovery/);
});

test('the page never fabricates a model, a price or a capability', () => {
  // The cards render what the API returned. Nothing here invents a row.
  assert.doesNotMatch(page, /Math\.random/);
  // The host is compared as a whole token, not as a substring: a longer host
  // cannot pass for the placeholder one, and a URL check that only looks for
  // a piece of a name is not a check.
  const hosts = new Set(page.toLowerCase().split(/[^a-z0-9.]+/));
  assert.equal(hosts.has('placeholder.com'), false);
  // The discovery timestamp is rendered only when it parses.
  assert.match(page, /Number\.isFinite\(Date\.parse\(model\.discoveredAt\)\)/);
});

test('the restructured page keeps one amber action and pages its cards', () => {
  // Owner rule: amber is selective — one primary action per screen.
  const amberActions = page.match(/data-primary-cta/g) ?? [];
  assert.equal(amberActions.length, 1);
  // Capacity is measured from the real grid box, never a hard-coded count.
  assert.match(page, /function useGridCapacity/);
  assert.match(page, /new ResizeObserver\(compute\)/);
  // Long catalogues are paged, never scrolled inside the fixed frame.
  assert.match(page, /const windowed = filtered\.slice\(/);
});
