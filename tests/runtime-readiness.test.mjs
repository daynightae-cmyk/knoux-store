/**
 * The runtime is resolved before a decision is made.
 *
 * A decision needs two things: the catalogue the router reads and the health
 * the router filters by. Both are process-local, and a process that has just
 * started has neither -- a cold function, a fresh container, a restarted
 * server. A router that reads an empty cache answers "no models are
 * available", which is true about the cache and false about the providers.
 *
 * So the routes that decide ask the providers to prove themselves first. This
 * is that resolution, exercised against the real adapters with the network
 * replaced by a recorded answer.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript, enableTypeScriptResolution } from './load.mjs';

enableTypeScriptResolution();
const registry = await loadTypeScript('../src/lib/ai/registry.ts');
const { resetOpenCodeConsoleCaches } = await import('../src/lib/ai/adapters/opencode-console-v2.ts');

const CATALOG_URL = 'https://opencode.ai/inference/openai/v1/models';
const CONFIG_URL = 'https://opencode.ai/console/api/v2/config';

const catalogue = {
  data: [
    {
      id: 'test-chat',
      name: 'Test Chat',
      type: 'chat',
      modalities: { input: ['text'], output: ['text'] },
      capabilities: { tools: { supported: true }, reasoning: { supported: false }, structured_output: true },
      limit: { context: 200000, output: 8192 },
      cost: { text: { input: { price: 1 }, output: { price: 2 } } },
    },
    {
      id: 'test-embedding',
      name: 'Test Embedding',
      type: 'embedding',
      modalities: { input: ['text'], output: ['embedding'] },
    },
  ],
};

const config = {
  providers: {
    opencode: {
      headers: { 'x-opencode-org-id': 'org_test_workspace' },
      models: { 'test-chat': { name: 'Test Chat' } },
    },
  },
};

/** The network, replaced by the two answers the Console gives. */
function stubConsole(t, { catalogStatus = 200, configStatus = 200 } = {}) {
  const original = globalThis.fetch;
  const calls = [];
  t.after(() => {
    globalThis.fetch = original;
    resetOpenCodeConsoleCaches();
    registry.clearDiscoveryCache();
  });
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    if (String(url).startsWith(CATALOG_URL)) {
      return catalogStatus === 200
        ? new Response(JSON.stringify(catalogue), { status: 200, headers: { 'content-type': 'application/json' } })
        : new Response('Invalid credential', { status: catalogStatus });
    }
    if (String(url).startsWith(CONFIG_URL)) {
      return configStatus === 200
        ? new Response(JSON.stringify(config), { status: 200, headers: { 'content-type': 'application/json' } })
        : new Response('denied', { status: configStatus });
    }
    throw new Error(`unexpected request: ${url}`);
  };
  return calls;
}

const env = { OPENCODE_CONSOLE_TOKEN: 'oc_sk_test_only_credential' };

test('the runtime is resolved: the catalogue is published and the health says so', async (t) => {
  stubConsole(t);
  await registry.resolveRuntime(env);

  const discovered = registry.getAllDiscoveredModels();
  const console = discovered.find((entry) => entry.providerId === 'opencode-console-v2');
  assert.ok(console, 'the resolved runtime must publish the catalogue');
  assert.ok(console.models.length > 0);
  // The chat model is published; the embedding model is not a build
  // candidate, and the catalogue says so.
  assert.ok(console.models.some((model) => model.modelId === 'test-chat'));
  assert.ok(!console.models.some((model) => model.modelId === 'test-embedding'));

  const health = registry.allProviderHealth(env).find((row) => row.providerId === 'opencode-console-v2');
  assert.equal(health.auth, 'AUTHENTICATED');
  assert.equal(health.discovery, 'DISCOVERY_VERIFIED');
  assert.equal(health.configured, true);
  // The count is the size of the catalogue the provider returned.
  assert.equal(health.modelCount, 2);
});

test('the answer is held: a second resolution does not ask again', async (t) => {
  const calls = stubConsole(t);
  await registry.resolveRuntime(env);
  const afterFirst = calls.length;
  await registry.resolveRuntime(env);
  // The catalogue and the overlay are cached inside the adapter, and the
  // health is cached in the process, so the second resolution costs nothing.
  assert.equal(calls.length, afterFirst);
});

test('a provider that refuses is recorded as a refusal, not as an empty catalogue', async (t) => {
  stubConsole(t, { catalogStatus: 401 });
  // A different credential: the health of the previous one does not answer
  // for this one, so the provider is measured again and the refusal is
  // recorded against the credential that was refused.
  await registry.resolveRuntime({ OPENCODE_CONSOLE_TOKEN: 'oc_sk_test_only_second_credential' });
  const health = registry.allProviderHealth({ OPENCODE_CONSOLE_TOKEN: 'oc_sk_test_only_second_credential' })
    .find((row) => row.providerId === 'opencode-console-v2');
  // The credential was refused, so it is not authenticated and the discovery
  // is not verified. The health says what happened.
  assert.notEqual(health.auth, 'AUTHENTICATED');
  assert.notEqual(health.discovery, 'DISCOVERY_VERIFIED');
  assert.ok(health.lastError, 'the refusal travels with the health');
});

test('a rotated credential is measured again, not inherited', async (t) => {
  stubConsole(t);
  await registry.resolveRuntime({ OPENCODE_CONSOLE_TOKEN: 'oc_sk_test_only_third_credential' });
  const health = registry.allProviderHealth({ OPENCODE_CONSOLE_TOKEN: 'oc_sk_test_only_third_credential' })
    .find((row) => row.providerId === 'opencode-console-v2');
  assert.equal(health.auth, 'AUTHENTICATED');
  assert.equal(health.discovery, 'DISCOVERY_VERIFIED');
});

test('an unconfigured provider is not resolved and is not failed', async (t) => {
  const calls = stubConsole(t);
  await registry.resolveRuntime({});
  // No credential, no request, and the provider is reported as unconfigured
  // rather than as broken.
  assert.equal(calls.length, 0);
  const health = registry.allProviderHealth({}).find((row) => row.providerId === 'opencode-console-v2');
  assert.equal(health.configured, false);
  assert.equal(health.auth, 'UNCONFIGURED');
});
