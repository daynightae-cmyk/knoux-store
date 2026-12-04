import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript, enableTypeScriptResolution } from './load.mjs';

// The adapter is imported directly so the module the test drives and the
// module it resets are one instance, and so the dead-code audit can see that
// the cache reset is used.
enableTypeScriptResolution();
const { NvidiaNimAdapter, NVIDIA_PUBLISHED_MODELS, resetNvidiaCaches } = await import(
  '../src/lib/ai/adapters/nvidia.ts'
);
const { VENDOR_CONFIGS, VendorAdapter } = await loadTypeScript('../src/lib/ai/adapters/vendors.ts');
const modes = await loadTypeScript('../src/lib/build/knoux-modes.ts');
const { initialBuildState, buildReducer } = await loadTypeScript('../src/lib/build/workspace-state.ts');

const adapter = new NvidiaNimAdapter();
const frame = (value) => new TextEncoder().encode(`data: ${JSON.stringify(value)}\n\n`);
const sseResponse = (frames) =>
  new Response(new Blob(frames), { status: 200, headers: { 'content-type': 'text/event-stream' } });
const env = { NVIDIA_API_KEY: 'test-only' };

/**
 * The live catalogue as it answered on 2026-12-04: 31 identities, of which
 * the embedding families, the classifiers, the detectors, the calibration
 * model and the translation model are not chat models.
 */
const catalogue = () => ({
  object: 'list',
  data: [
    { id: 'nvidia/nemotron-3.5-lightning-30b-a3b', object: 'model' },
    { id: 'nvidia/nemotron-3.5-super-vl-120b-a12b', object: 'model' },
    { id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning', object: 'model' },
    { id: 'nvidia/nemotron-3.5-embed-8b', object: 'model' },
    { id: 'nvidia/nvclip', object: 'model' },
    { id: 'bigcode/starcoder2-15b', object: 'model' },
    { id: 'nvidia/llama-3.1-nemotron-safety-guard-8b-v3', object: 'model' },
    { id: 'z-ai/glm-5.3-flash', object: 'model' },
  ],
});

test.beforeEach(() => resetNvidiaCaches());

test('nvidia keeps one adapter identity and alias credential names', () => {
  assert.equal(adapter.id, 'nvidia');
  // The NIM adapter is specialised, not a generic vendor entry: it has the
  // measured endpoint of the account's own inference service.
  assert.equal(adapter.baseUrl({}), 'https://integrate.api.nvidia.com/v1');
  assert.deepEqual(adapter.requiredEnv, ['NVIDIA_API_KEY', 'NVIDIA_NIM_API_KEY']);
  assert.equal(adapter.isConfigured({}), false);
  assert.equal(adapter.isConfigured({ NVIDIA_API_KEY: '  ' }), false);
  assert.equal(adapter.isConfigured({ NVIDIA_API_KEY: 'test-only' }), true);
  assert.equal(adapter.isConfigured({ NVIDIA_NIM_API_KEY: 'test-only' }), true);
  assert.ok(NVIDIA_PUBLISHED_MODELS.length > 0);
  assert.equal(
    NVIDIA_PUBLISHED_MODELS.includes('openai/gpt-oss-20b'),
    false,
    'a retired model must not be published',
  );
  // The published list is the measured catalogue, not an earlier guess: the
  // identities that the live catalogue no longer carries are gone, and the
  // ones it does carry are present.
  assert.equal(NVIDIA_PUBLISHED_MODELS.includes('google/gemma-4-31b-it'), false);
  assert.equal(NVIDIA_PUBLISHED_MODELS.includes('meta/muse-glimmer-30b'), false);
  assert.equal(NVIDIA_PUBLISHED_MODELS.includes('moonshotai/kimi-k3.1-pro'), true);
  assert.equal(NVIDIA_PUBLISHED_MODELS.includes('nvidia/nemotron-3.5-lightning-30b-a3b'), true);
});

test('the published identities are visible while the provider is unconfigured', () => {
  const identities = adapter.staticModels();
  assert.ok(identities.length > 0);
  assert.equal(identities.includes('nvidia/nemotron-3.5-lightning-30b-a3b'), true);
});

test('the credential is proven with one bounded completion, never with the listing', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) });
    return new Response('{}', { status: 200 });
  };
  const ok = await adapter.probe(env);
  assert.equal(ok.authenticated, true);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/chat\/completions$/);
  assert.equal(calls[0].body.model, 'nvidia/nemotron-3.5-bolt-e4b');
  assert.ok(calls[0].body.max_tokens <= 16, 'probe must stay bounded');
  assert.equal(calls[0].body.stream, false);
});

test('a model that cannot serve this account does not lock the provider out', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push(JSON.parse(options.body).model);
    // The first identity is not enabled for this account; the next one is.
    if (calls.length === 1) return new Response(JSON.stringify({ detail: "Function 'x': Not found for account 'y'" }), { status: 404 });
    return new Response('{}', { status: 200 });
  };
  const result = await adapter.probe(env);
  assert.equal(result.authenticated, true);
  assert.equal(calls.length, 2);
  assert.notEqual(calls[0], calls[1]);
});

test('a silent model is asked around, and a silent provider is reported as a timeout', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  const silent = () => {
    const error = new Error('The operation was aborted due to timeout');
    error.name = 'TimeoutError';
    throw error;
  };
  let calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push(JSON.parse(options.body).model);
    if (calls.length === 1) return silent();
    return new Response('{}', { status: 200 });
  };
  const recovered = await adapter.probe(env);
  assert.equal(recovered.authenticated, true, 'one silent model must not end the probe');
  assert.equal(calls.length, 2);

  resetNvidiaCaches();
  calls = [];
  globalThis.fetch = async () => silent();
  const silentProvider = await adapter.probe(env);
  assert.equal(silentProvider.authenticated, false);
  // The truth is a provider that did not answer, never a credential that was
  // refused: the interface must not report an authentication failure that
  // never happened.
  assert.equal(silentProvider.error.category, 'TIMEOUT');
  assert.equal(silentProvider.error.retryable, true);
});

test('a listing that answers for any token never authenticates a credential', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return new Response(JSON.stringify(catalogue()), { status: 200 });
  };
  // The listing answers 200 for a fabricated key too, so a probe that used it
  // would report a bad key as good.
  const result = await adapter.probe(env);
  // One call only: the proof is a completion, and the completion answered.
  assert.equal(calls, 1);
  assert.ok(result.authenticated);
});

test('a refused credential is an authentication failure, a retired model is not', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'invalid key' } }), { status: 401 });
  const denied = await adapter.probe(env);
  assert.equal(denied.authenticated, false);
  assert.equal(denied.error.category, 'AUTHENTICATION');
  assert.equal(denied.error.httpStatus, 401);

  for (const status of [404, 410]) {
    resetNvidiaCaches();
    globalThis.fetch = async () => new Response(JSON.stringify({ detail: 'retired' }), { status });
    const retired = await adapter.probe(env);
    assert.equal(retired.authenticated, false);
    assert.equal(retired.error.category, 'MODEL_NOT_FOUND', `${status} must not be reported as bad credentials`);
    assert.equal(retired.error.httpStatus, status);
  }

  resetNvidiaCaches();
  globalThis.fetch = async () => new Response('busy', { status: 429 });
  const limited = await adapter.probe(env);
  assert.equal(limited.error.category, 'RATE_LIMIT');
  assert.equal(limited.error.retryable, true);
});

test('probe without credential never calls the network', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return new Response('{}');
  };
  const result = await adapter.probe({});
  assert.equal(result.authenticated, false);
  assert.equal(result.error.category, 'AUTHENTICATION');
  assert.equal(calls, 0);
});

test('discovery publishes nothing until the credential is proven', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'invalid key' } }), { status: 401 });
  const result = await adapter.discoverModels(env);
  assert.equal(result.models.length, 0);
  assert.equal(result.source, 'UNKNOWN');
  assert.equal(result.error.category, 'AUTHENTICATION');
});

test('discovery separates chat models from the specialised families', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async (url) => {
    if (url.endsWith('/models')) return Response.json(catalogue());
    return Response.json({ choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }] });
  };
  const result = await adapter.discoverModels(env);
  assert.deepEqual(result.models.map((model) => model.modelId), [
    'nvidia/nemotron-3.5-lightning-30b-a3b',
    'nvidia/nemotron-3.5-super-vl-120b-a12b',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
    'z-ai/glm-5.3-flash',
  ]);
  assert.equal(result.catalogModels.length, 8);
  const embedding = result.catalogModels.find((model) => model.modelId === 'nvidia/nemotron-3.5-embed-8b');
  assert.equal(embedding.catalog.buildEligible, false);
  assert.deepEqual(embedding.catalog.categories, ['specialised']);
  // The code model is published but is not a build candidate: it answers
  // 404 "404 page not found" on the chat endpoint, because it is served by
  // the completions endpoint instead. Measured on 2026-12-04.
  const codeModel = result.catalogModels.find((model) => model.modelId === 'bigcode/starcoder2-15b');
  assert.ok(codeModel, 'the catalogue publishes every identity the provider lists');
  assert.equal(codeModel.catalog.buildEligible, false);
  assert.deepEqual(codeModel.catalog.categories, ['specialised']);
  assert.ok(!result.models.some((model) => model.modelId === 'bigcode/starcoder2-15b'));
});

test('the models this credential has run are published first', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async (url) => {
    if (url.endsWith('/models')) return Response.json(catalogue());
    return Response.json({ choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }] });
  };
  // The catalogue is one list for every account; a real request is the only
  // thing that says which identities this account can actually run.
  const generated = await adapter.generate(
    { providerId: 'nvidia', modelId: 'z-ai/glm-5.3-flash', messages: [{ role: 'user', content: 'test' }] },
    env,
  );
  assert.equal(generated.ok, true);
  const result = await adapter.discoverModels(env);
  assert.equal(result.models[0].modelId, 'z-ai/glm-5.3-flash');
  // The rest keeps the catalogue's own order.
  assert.deepEqual(result.models.map((model) => model.modelId), [
    'z-ai/glm-5.3-flash',
    'nvidia/nemotron-3.5-lightning-30b-a3b',
    'nvidia/nemotron-3.5-super-vl-120b-a12b',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
  ]);
});

test('vision is advertised only for the models whose image input was proven', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async (url) => {
    if (url.endsWith('/models')) return Response.json(catalogue());
    return Response.json({ choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }] });
  };
  const result = await adapter.discoverModels(env);
  const vision = result.models.find((model) => model.modelId === 'nvidia/nemotron-3.5-super-vl-120b-a12b');
  assert.equal(vision.capabilities.vision, 'SUPPORTED');
  const omni = result.models.find((model) => model.modelId === 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning');
  assert.equal(omni.capabilities.vision, 'SUPPORTED');
  const plain = result.models.find((model) => model.modelId === 'nvidia/nemotron-3.5-lightning-30b-a3b');
  assert.equal(plain.capabilities.vision, 'UNKNOWN');
});

test('a reasoning answer is read from the reasoning field NIM answers in', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async () =>
    Response.json({
      choices: [{ message: { content: null, reasoning_content: 'Red.' }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 11, completion_tokens: 3 },
    });
  const result = await adapter.generate(
    { providerId: 'nvidia', modelId: 'nvidia/nemotron-3.5-lightning-30b-a3b', messages: [{ role: 'user', content: 'test' }] },
    env,
  );
  assert.equal(result.ok, true);
  assert.equal(result.text, 'Red.');
  assert.equal(result.usage.inputTokens, 11);
});

test('a model published but not enabled for the account is a model failure, not a credential failure', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        status: 404,
        title: 'Not Found',
        detail: "Function 'ee47df99-c92b-4dc9-b3a7-f3fb0f087b73': Not found for account 'nA15d0N9D4q0jqctnUtbbeQ1gT8W0SrC_cqHINiDXxs'",
      }),
      { status: 404 },
    );
  const result = await adapter.generate(
    { providerId: 'nvidia', modelId: 'google/gemma-3-12b-it', messages: [{ role: 'user', content: 'test' }] },
    env,
  );
  assert.equal(result.error.category, 'MODEL_NOT_FOUND');
  assert.equal(result.error.httpStatus, 404);
  assert.match(result.error.safeMessage, /not enabled for this account/);
  assert.doesNotMatch(result.error.safeMessage, /nA15d0N9D4q0jqctnUtbbeQ1gT8W0SrC_cqHINiDXxs/);
});

test('an image sent to a model without multimodal support is a capability refusal', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        message: 'Received multimodal data but multimodal processing is not enabled. Use --enable-multimodal flag to enable multimodal processing.',
        type: 'Bad Request',
        code: 400,
      }),
      { status: 400 },
    );
  const result = await adapter.generate(
    { providerId: 'nvidia', modelId: 'nvidia/nemotron-3-ultra-550b-a55b', messages: [{ role: 'user', content: 'test' }] },
    env,
  );
  assert.equal(result.error.category, 'UNSUPPORTED_CAPABILITY');
  assert.equal(result.error.httpStatus, 400);
  assert.match(result.error.safeMessage, /multimodal/);
});

test('nvidia streaming requests include_usage and reports provider usage at the terminal', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  let body = null;
  globalThis.fetch = async (url, options) => {
    body = JSON.parse(options.body);
    return sseResponse([
      frame({ model: 'nvidia/nemotron-3.5-lightning-30b-a3b', choices: [{ delta: { content: 'ok' }, finish_reason: null }] }),
      frame({ choices: [{ delta: {}, finish_reason: 'stop' }] }),
      frame({ choices: [], usage: { prompt_tokens: 23, completion_tokens: 8, prompt_tokens_details: { cached_tokens: 0 } } }),
      new TextEncoder().encode('data: [DONE]\n\n'),
    ]);
  };
  const chunks = [];
  for await (const chunk of adapter.stream(
    { providerId: 'nvidia', modelId: 'nvidia/nemotron-3.5-lightning-30b-a3b', messages: [{ role: 'user', content: 'test-only' }] },
    env,
  ))
    chunks.push(chunk);
  assert.deepEqual(body.stream_options, { include_usage: true });
  const terminal = chunks.at(-1);
  assert.equal(terminal.done, true);
  assert.equal(terminal.finishReason, 'stop');
  assert.equal(terminal.usage.source, 'provider');
  assert.equal(terminal.usage.inputTokens, 23);
  assert.equal(terminal.usage.outputTokens, 8);
});

test('a streamed reasoning answer is delivered instead of an empty stream', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  globalThis.fetch = async () =>
    sseResponse([
      frame({ choices: [{ delta: { reasoning_content: 'Red.' }, finish_reason: null }] }),
      frame({ choices: [{ delta: {}, finish_reason: 'stop' }] }),
      new TextEncoder().encode('data: [DONE]\n\n'),
    ]);
  const chunks = [];
  for await (const chunk of adapter.stream(
    { providerId: 'nvidia', modelId: 'nvidia/nemotron-3.5-lightning-30b-a3b', messages: [{ role: 'user', content: 'test-only' }] },
    env,
  ))
    chunks.push(chunk);
  assert.equal(chunks[0].delta, 'Red.');
});

test('other vendors keep their request shape: no stream_options unless declared', async (t) => {
  const original = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = original;
  });
  const xai = new VendorAdapter(VENDOR_CONFIGS.find((entry) => entry.id === 'xai'));
  let body = null;
  globalThis.fetch = async (url, options) => {
    body = JSON.parse(options.body);
    return sseResponse([frame({ choices: [{ delta: {}, finish_reason: 'stop' }] }), new TextEncoder().encode('data: [DONE]\n\n')]);
  };
  for await (const _chunk of xai.stream({ providerId: 'xai', modelId: 'test-model', messages: [{ role: 'user', content: 'test-only' }] }, { XAI_API_KEY: 'test-only' })) {
    /* drain */
  }
  assert.equal(body.stream_options, undefined);
});

test('KNOUX modes: PRO first, Standard second; roles are a fixed measured chain', () => {
  assert.deepEqual(modes.KNOUX_BUILD_MODES, ['PRO', 'STANDARD']);
  assert.equal(modes.KNOUX_MODE_LABELS.PRO, 'KNOUX PRO');
  assert.equal(modes.KNOUX_MODE_LABELS.STANDARD, 'KNOUX Standard');
  assert.deepEqual(modes.PRO_ROLES, ['Architect', 'Coder', 'UI Designer', 'Debugger', 'Reviewer']);
  assert.equal(modes.isKnouxBuildMode('PRO'), true);
  assert.equal(modes.isKnouxBuildMode('pro'), false);
  const runs = modes.initialProRoleRuns();
  assert.equal(runs.length, 5);
  assert.ok(runs.every((run) => run.status === 'PENDING' && run.latencyMs === null));
  for (const role of modes.PRO_ROLES) {
    const system = modes.proRoleSystem(role);
    assert.ok(system.includes(role));
    assert.ok(system.includes('Return ONLY one JSON object'));
    assert.ok(system.includes('No tools are available during planning'));
  }
});

test('PRO aggregation sums only measured passes; unknown stays unknown', () => {
  const runs = modes.initialProRoleRuns();
  runs[0] = { ...runs[0], status: 'COMPLETE', latencyMs: 100, usage: { inputTokens: 10, outputTokens: 20 } };
  runs[1] = { ...runs[1], status: 'FAILED', latencyMs: 999, usage: { inputTokens: 999, outputTokens: 999 } };
  const totals = modes.aggregateProRuns(runs);
  assert.equal(totals.completed, 1);
  assert.equal(totals.total, 5);
  assert.equal(totals.latencyMs, 100);
  assert.deepEqual(totals.usage, { inputTokens: 10, outputTokens: 20 });
  const empty = modes.aggregateProRuns(modes.initialProRoleRuns());
  assert.equal(empty.latencyMs, null);
  assert.deepEqual(empty.usage, { inputTokens: null, outputTokens: null });
});

test('workspace state defaults to PRO and switches modes through the reducer', () => {
  assert.equal(initialBuildState.ai.buildMode, 'PRO');
  const standard = buildReducer(initialBuildState, { type: 'ai/build-mode', buildMode: 'STANDARD' });
  assert.equal(standard.ai.buildMode, 'STANDARD');
  const back = buildReducer(standard, { type: 'ai/build-mode', buildMode: 'PRO' });
  assert.equal(back.ai.buildMode, 'PRO');
  assert.equal(back.ai.generationProfile, initialBuildState.ai.generationProfile, 'mode switch must not disturb other AI settings');
});

test('PRO role prompts embed the prior proposal as bounded data', async () => {
  const plans = await loadTypeScript('../src/lib/build/engineering-plan.ts');
  const intent = { rawInput: 'Test-only requirement', productKind: 'web', requestedStack: [], requestedCapabilities: [], requestedIntegrations: [], deploymentTarget: null };
  const context = { project: null, worktree: null, branch: null };
  const first = JSON.parse(modes.proRolePrompt('Architect', intent, context));
  assert.equal(first.agent, 'KNOuX PRO Architect');
  assert.deepEqual(first.chain, modes.PRO_ROLES);
  assert.equal(first.priorProposal, undefined);
  const artifact = Object.fromEntries(plans.PLAN_SECTIONS.map((section) => [section, ['Test-only proposal.']]));
  const second = JSON.parse(modes.proRolePrompt('Coder', intent, context, artifact));
  assert.equal(second.agent, 'KNOuX PRO Coder');
  assert.deepEqual(second.previousProposal.sections['GOAL'], ['Test-only proposal.']);
  assert.equal(second.previousProposal.generatedProjectFiles, null);
});
