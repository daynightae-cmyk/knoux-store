import test from 'node:test';
import assert from 'node:assert/strict';
import { enableTypeScriptResolution } from './load.mjs';
enableTypeScriptResolution();
const { OpenCodeConsoleV2Adapter, resetOpenCodeConsoleCaches } = await import(
  '../src/lib/ai/adapters/opencode-console-v2.ts'
);
const env = { OPENCODE_CONSOLE_TOKEN: 'oc_sk_TEST_ONLY_NEVER_LIVE' };
const request = {
  providerId: 'opencode-console-v2',
  modelId: 'kimi-k2.6',
  messages: [{ role: 'user', content: 'Contract fixture only' }],
};

/**
 * The two reads the Console publishes, as they answered on 2026-12-04:
 *
 * - the catalogue carries the model identities and their full metadata, and
 *   answers HTTP 401 to a token it does not accept;
 * - the workspace configuration carries the organisation binding and the
 *   access map. Every entry of that map was `disabled: true`, so the map is
 *   an access overlay and NOT the model list.
 */
const catalogue = () => ({
  object: 'list',
  data: [
    {
      id: 'kimi-k2.6',
      name: 'Kimi K2.6',
      description: 'Long-context reasoning model',
      type: 'chat',
      modalities: { input: ['text', 'image/png'], output: ['text'] },
      capabilities: { tools: { supported: true }, reasoning: { supported: true }, structured_output: true, temperature: true, top_p: true },
      limit: { context: 200000, output: 32000 },
      cost: { text: { input: { price: 0.3, cache: { read: 0.03 } }, output: { price: 1.2 } } },
      release_date: '2026-01-01',
    },
    {
      id: 'free-flash',
      name: 'Free Flash',
      type: 'chat',
      modalities: { input: ['text'], output: ['text'] },
      capabilities: { tools: { supported: false }, reasoning: { supported: false } },
      limit: { context: 128000 },
      cost: { text: { input: { price: 0 }, output: { price: 0 } } },
    },
    {
      id: 'text-embedding-3-small',
      name: 'Embedding Small',
      type: 'embedding',
      modalities: { input: ['text'], output: ['text'] },
    },
  ],
});
const config = () => ({
  providers: {
    opencode: {
      name: 'Personal / OpenCode',
      headers: { 'x-opencode-org-id': 'org_fixture' },
      models: { 'kimi-k2.6': { disabled: true } },
    },
  },
  mcp: { private: { token: 'NEVER_PROJECT_THIS' } },
});

const adapter = (orgId) => new OpenCodeConsoleV2Adapter(orgId);

/** Routes the two Console reads; anything else is a programming error. */
const consoleRoutes = (overrides = {}) =>
  async (url) => {
    if (url === 'https://opencode.ai/inference/openai/v1/models') {
      return overrides.catalogue ? overrides.catalogue() : Response.json(catalogue());
    }
    if (url === 'https://opencode.ai/console/api/v2/config') {
      return overrides.config ? overrides.config() : Response.json(config());
    }
    throw new Error(`Unexpected network call: ${url}`);
  };

test.beforeEach(() => resetOpenCodeConsoleCaches());

test('Console V2 never borrows Go/Zen credentials and never probes without its service account', async (t) => {
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    calls++;
    throw new Error('Unexpected network');
  });
  const instance = adapter();
  assert.equal((await instance.probe({ OPENCODE_GO_API_KEY: 'TEST_ONLY', OPENCODE_ZEN_API_KEY: 'TEST_ONLY' })).authenticated, false);
  assert.equal((await instance.probe({ OPENCODE_CONSOLE_TOKEN: 'user_token' })).authenticated, false);
  assert.equal(calls, 0);
});

test('the catalogue, not the configuration, is the model list — and it authenticates', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push(url);
    if (url === 'https://opencode.ai/inference/openai/v1/models') {
      assert.equal(init.headers.authorization, `Bearer ${env.OPENCODE_CONSOLE_TOKEN}`);
      return Response.json(catalogue());
    }
    return Response.json(config());
  });
  const result = await adapter().discoverModels(env);
  // The chat models are published; the embedding identity is catalogued but
  // is not a build model; the workspace-disabled chat model is catalogued
  // but not offered.
  assert.deepEqual(result.models.map((model) => model.modelId), ['free-flash']);
  assert.equal(result.catalogModels.length, 3);
  assert.equal(result.source, 'LIVE');
  assert.equal(result.error, null);
  assert.ok(calls.some((call) => String(call) === 'https://opencode.ai/inference/openai/v1/models'));
});

test('a workspace-disabled model is catalogued, never offered, and never fabricated', async (t) => {
  t.mock.method(globalThis, 'fetch', consoleRoutes());
  const result = await adapter().discoverModels(env);
  const disabled = result.catalogModels.find((model) => model.modelId === 'kimi-k2.6');
  assert.equal(disabled.catalog.buildEligible, false);
  assert.equal(result.models.some((model) => model.modelId === 'kimi-k2.6'), false);
  // The model that the workspace does not disable IS offered.
  assert.equal(result.models.some((model) => model.modelId === 'free-flash'), true);
});

test('a model the workspace map does not mention stays available', async (t) => {
  // Measured on 2026-12-04: the workspace map lists 72 identities, all of
  // them disabled, while the catalogue publishes 72 of which a third are
  // disabled. A model absent from the map is reachable, so refusing it
  // would hide two thirds of the catalogue.
  t.mock.method(globalThis, 'fetch', consoleRoutes());
  const result = await adapter().discoverModels(env);
  assert.equal(result.models.length, 1);
  assert.equal(result.models[0].modelId, 'free-flash');
  assert.equal(result.error, null);
});

test('the catalogue metadata becomes the model contract, not a hint', async (t) => {
  t.mock.method(globalThis, 'fetch', consoleRoutes());
  const result = await adapter().discoverModels(env);
  const model = result.catalogModels.find((entry) => entry.modelId === 'kimi-k2.6');
  assert.equal(model.displayName, 'Kimi K2.6');
  assert.equal(model.contextWindow, 200000);
  assert.equal(model.maxOutputTokens, 32000);
  assert.equal(model.modalities.imageInput, true);
  assert.equal(model.capabilities.tools, 'SUPPORTED');
  assert.equal(model.capabilities.structuredOutput, 'SUPPORTED');
  assert.equal(model.capabilities.reasoning, 'SUPPORTED');
  assert.equal(model.capabilities.vision, 'SUPPORTED');
  assert.equal(model.controls.temperature, true);
  assert.equal(model.pricing.inputPerMillion, 0.3);
  assert.equal(model.pricing.outputPerMillion, 1.2);
  assert.equal(model.pricing.cachedInputPerMillion, 0.03);
  assert.equal(model.catalog.metadataSource, 'API_METADATA');
  const free = result.models.find((entry) => entry.modelId === 'free-flash');
  assert.equal(free.catalog.free, true);
  assert.equal(free.contextWindow, 128000);
  assert.equal(free.pricing.inputPerMillion, 0);
  assert.equal(free.capabilities.tools, 'UNSUPPORTED');
  assert.equal(free.modalities.imageInput, false);
});

test('the private console inventory is never projected', async (t) => {
  t.mock.method(globalThis, 'fetch', consoleRoutes());
  const result = await adapter().discoverModels(env);
  assert.doesNotMatch(JSON.stringify(result), /NEVER_PROJECT_THIS|oc_sk_|org_fixture/);
});

test('an unavailable access map withholds eligibility instead of claiming availability', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    consoleRoutes({ config: () => new Response('unavailable', { status: 503 }) }),
  );
  const result = await adapter().discoverModels(env);
  assert.equal(result.models.length, 0);
  assert.equal(result.catalogModels.length, 3);
  assert.ok(result.error);
  assert.equal(result.catalogModels.every((model) => model.catalog.buildEligible === false), true);
});

test('the probe proves the credential against the catalogue and never spends inference', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(url);
    return Response.json(catalogue());
  });
  const result = await adapter().probe(env);
  assert.equal(result.authenticated, true);
  assert.deepEqual(calls, ['https://opencode.ai/inference/openai/v1/models']);
  assert.match(result.detail, /3 models/);
});

test('a fabricated credential is refused by the catalogue with 401', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(JSON.stringify({ error: { type: 'authentication_error', message: 'Invalid credential' } }), {
        status: 401,
      }),
  );
  const result = await adapter().probe(env);
  assert.equal(result.authenticated, false);
  assert.equal(result.error.category, 'AUTHENTICATION');
  assert.equal(result.error.httpStatus, 401);
});

test('a disabled model is refused before inference with the console page to change', async (t) => {
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls++;
    if (url.endsWith('/config')) return Response.json(config());
    if (url.endsWith('/models')) return Response.json(catalogue());
    throw new Error('Inference must not be attempted for a disabled model');
  });
  const result = await adapter().generate(request, env);
  assert.equal(result.error.category, 'AUTHENTICATION');
  assert.equal(result.error.httpStatus, 403);
  assert.match(result.error.safeMessage, /Model access is disabled/);
  assert.match(result.error.safeMessage, /opencode\.ai\/console/);
  assert.equal(calls, 2);
});

test('a model outside the catalogue is refused, and a non-chat model is refused as unsupported', async (t) => {
  t.mock.method(globalThis, 'fetch', consoleRoutes());
  const missing = await adapter().generate({ ...request, modelId: 'not-published' }, env);
  assert.equal(missing.error.category, 'MODEL_NOT_FOUND');
  const embedding = await adapter().generate({ ...request, modelId: 'text-embedding-3-small' }, env);
  assert.equal(embedding.error.category, 'UNSUPPORTED_CAPABILITY');
});

test('an accepted model reaches inference with the workspace organisation header', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push(url);
    if (url.endsWith('/config')) return Response.json(config());
    if (url.endsWith('/models')) return Response.json(catalogue());
    assert.equal(url, 'https://opencode.ai/inference/openai/v1/chat/completions');
    assert.equal(init.headers['x-opencode-org-id'], 'org_fixture');
    return Response.json({ choices: [{ message: { content: 'Fixture response' }, finish_reason: 'stop' }], model: request.modelId });
  });
  const result = await adapter().generate({ ...request, modelId: 'free-flash' }, env);
  assert.equal(result.text, 'Fixture response');
  assert.equal(calls.length, 3);
});

test('a reasoning answer is read from the reasoning field the Console documents', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/config')) return Response.json(config());
    if (url.endsWith('/models')) return Response.json(catalogue());
    return Response.json({
      choices: [{ message: { content: null, reasoning_content: 'The answer is 42' }, finish_reason: 'stop' }],
      model: request.modelId,
    });
  });
  const result = await adapter().generate({ ...request, modelId: 'free-flash' }, env);
  assert.equal(result.text, 'The answer is 42');
});

test('an exhausted free allowance is a rate limit that will not succeed on retry', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/config')) return Response.json(config());
    if (url.endsWith('/models')) return Response.json(catalogue());
    return new Response(
      'Free usage limit reached. Free models work in OpenCode; subscribe to OpenCode Go to keep going.',
      { status: 429 },
    );
  });
  const result = await adapter().generate({ ...request, modelId: 'free-flash' }, env);
  assert.equal(result.error.category, 'RATE_LIMIT');
  assert.equal(result.error.httpStatus, 429);
  assert.equal(result.error.retryable, false);
  assert.match(result.error.safeMessage, /Free usage limit/);
});

test('the Console refusal names the workspace page where access is changed', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/config')) return Response.json(config());
    if (url.endsWith('/models')) return Response.json(catalogue());
    return new Response('Model access is disabled. Change model access at https://opencode.ai/console.', {
      status: 403,
    });
  });
  const result = await adapter().generate({ ...request, modelId: 'free-flash' }, env);
  assert.equal(result.error.category, 'AUTHENTICATION');
  assert.equal(result.error.httpStatus, 403);
  assert.match(result.error.safeMessage, /Model access is disabled/);
});

test('a stream refusal is reported as one terminal chunk with the same category', async (t) => {
  t.mock.method(globalThis, 'fetch', consoleRoutes());
  const chunks = [];
  for await (const chunk of adapter().stream({ ...request, modelId: 'not-published' }, env)) chunks.push(chunk);
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].done, true);
  assert.equal(chunks[0].error.category, 'MODEL_NOT_FOUND');
});

const zenIdentity = await import('../src/lib/ai/adapters/opencode-zen.ts');

test('legacy Zen recovery identity stays distinct from Go and Console V2 without claiming runtime support', () => {
  assert.equal(zenIdentity.OPENCODE_ZEN_ID, 'opencode-zen');
  assert.equal(zenIdentity.OPENCODE_GO_ID, 'opencode-go');
  assert.equal(zenIdentity.OPENCODE_ZEN_ENV, 'OPENCODE_ZEN_API_KEY');
  assert.equal(zenIdentity.OPENCODE_GO_ENV, 'OPENCODE_GO_API_KEY');
  assert.notEqual(zenIdentity.OPENCODE_ZEN_BASE_URL, zenIdentity.OPENCODE_GO_BASE_URL);
  assert.equal(zenIdentity.OPENCODE_ZEN_STATUS.identity, 'PARTIAL');
  assert.equal(zenIdentity.OPENCODE_ZEN_STATUS.auth, 'UNTESTED');
  assert.equal(zenIdentity.OPENCODE_ZEN_STATUS.inference, 'BLOCKED');
});
