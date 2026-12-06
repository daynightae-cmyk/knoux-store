/**
 * The router's orbital ring reads the decision; it does not make one.
 *
 * The failure this guards against is a decorative ring that invents a fleet:
 * nodes for providers that were never configured, a green core with no route,
 * or a "selected" badge on a provider the router refused. Every assertion here
 * is about a tone or a label matching a fact the page already had.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const { routerOrbit } = await loadTypeScript(
  '../src/components/build/ai/router-orbit-facts.ts',
);

const provider = (id, configured, status = configured ? 'available' : 'unconfigured') => ({
  id,
  displayName: id,
  configured,
  status,
});

const toneOf = (orbit, id) => orbit.nodes.find((node) => node.id === id)?.tone;

test('before a decision the ring states the registry, not a route', () => {
  const orbit = routerOrbit([provider('google', true), provider('anthropic', false)], null, 'auto');

  assert.equal(orbit.coreLabel, 'ROUTER');
  assert.equal(orbit.coreDetail, 'AUTO');
  assert.equal(toneOf(orbit, 'google'), 'configured');
  assert.equal(toneOf(orbit, 'anthropic'), 'absent');
  assert.match(orbit.ariaLabel, /1 of 2 providers configured/);
});

test('an empty registry is an honest empty ring, not a fabricated fleet', () => {
  const orbit = routerOrbit([], null, 'manual');
  assert.deepEqual(orbit.nodes, []);
  assert.equal(orbit.coreLabel, 'ROUTER');
  assert.equal(orbit.coreDetail, 'MANUAL');
  assert.equal(orbit.ariaLabel, 'Provider ring: no providers detected.');
});

test('a resolved route tones each provider by what the router decided', () => {
  const providers = [
    provider('google', true),
    provider('anthropic', true),
    provider('openai', true),
    provider('groq', false),
  ];
  const decision = {
    status: 'resolved',
    selected: { providerId: 'google', modelId: 'gemini-2.5-pro' },
    candidates: [
      { providerId: 'google', modelId: 'gemini-2.5-pro', accepted: true },
      { providerId: 'anthropic', modelId: 'claude-sonnet', accepted: true },
      { providerId: 'openai', modelId: 'gpt-x', accepted: false },
    ],
    fallbackChain: [{ providerId: 'anthropic', modelId: 'claude-sonnet' }],
    blocker: null,
  };

  const orbit = routerOrbit(providers, decision, 'auto');

  assert.equal(orbit.coreLabel, 'gemini-2.5-pro');
  assert.equal(orbit.coreDetail, 'google');
  assert.equal(toneOf(orbit, 'google'), 'selected');
  assert.equal(toneOf(orbit, 'anthropic'), 'accepted');
  assert.equal(toneOf(orbit, 'openai'), 'rejected');
  // Configured but never evaluated: a real provider, not part of this decision.
  assert.equal(toneOf(orbit, 'groq'), 'absent');
  assert.match(orbit.ariaLabel, /chosen from 3 candidates/);
});

test('an unavailable route says so instead of showing a selected model', () => {
  const orbit = routerOrbit([provider('google', true)], {
    status: 'unavailable',
    selected: null,
    candidates: [],
    fallbackChain: [],
    blocker: 'No configured provider supports vision.',
  }, 'manual');

  assert.equal(orbit.coreLabel, 'UNAVAILABLE');
  assert.equal(orbit.coreDetail, 'NO ROUTE');
  assert.match(orbit.ariaLabel, /No configured provider supports vision\./);
});

test('a refused registry still draws the providers the decision evaluated', () => {
  const orbit = routerOrbit([], {
    status: 'resolved',
    selected: { providerId: 'google', modelId: 'gemini-2.5-pro' },
    candidates: [
      { providerId: 'google', modelId: 'gemini-2.5-pro', accepted: true },
      { providerId: 'groq', modelId: 'llama', accepted: false },
    ],
    fallbackChain: [],
    blocker: null,
  }, 'auto');

  assert.deepEqual(orbit.nodes.map((node) => node.id), ['google', 'groq']);
  assert.equal(toneOf(orbit, 'google'), 'selected');
  assert.equal(toneOf(orbit, 'groq'), 'rejected');
});

test('the ring never shows more than six nodes', () => {
  const many = Array.from({ length: 9 }, (_, i) => provider(`p${i}`, true));
  assert.equal(routerOrbit(many, null, 'auto').nodes.length, 6);
});

test('the ring keeps the configured providers rather than the first six declared', () => {
  const providers = [
    ...Array.from({ length: 8 }, (_, i) => provider(`blank${i}`, false)),
    provider('nvidia', true, 'available'),
    provider('ollama', true, 'unavailable'),
  ];

  const orbit = routerOrbit(providers, null, 'auto');

  assert.equal(orbit.nodes.length, 6);
  assert.deepEqual(orbit.nodes.slice(0, 2).map((node) => node.id), ['nvidia', 'ollama']);
  assert.equal(orbit.nodes[0].tone, 'configured');
  assert.ok(orbit.nodes.slice(2).every((node) => node.tone === 'absent'));
  assert.match(orbit.ariaLabel, /2 of 10 providers configured/);
});