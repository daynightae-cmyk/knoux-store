import test from 'node:test';
import assert from 'node:assert/strict';
import { enableTypeScriptResolution } from './load.mjs';

enableTypeScriptResolution();

const execution = await import('../src/lib/build/execution-mode.ts');

const mini = { id: 'mini', label: 'Mini', contextWindow: 8_000, supportsTools: true, supportsVision: false, tags: ['fast'] };
const standard = { id: 'standard', label: 'Standard', contextWindow: 128_000, supportsTools: true, supportsVision: true, tags: ['chat'] };
const pro = { id: 'pro', label: 'Pro', contextWindow: 200_000, supportsTools: true, supportsVision: true, tags: ['reasoning', 'pro'] };
const textOnly = { id: 'text', label: 'Text', contextWindow: 32_000, supportsTools: false, supportsVision: false, tags: [] };

test('Default resolves to the balanced compatible model, not the strongest', () => {
  const result = execution.resolveExecutionMode({ mode: 'default', providerId: 'p1', models: [mini, standard, pro] });
  assert.equal(result.available, true);
  assert.equal(result.modelId, 'standard');
  assert.equal(result.fallback, false);
});

test('Max resolves to the strongest compatible model of the same provider', () => {
  const result = execution.resolveExecutionMode({ mode: 'max', providerId: 'p1', models: [mini, standard, pro] });
  assert.equal(result.available, true);
  assert.equal(result.providerId, 'p1', 'Max must never switch provider');
  assert.equal(result.modelId, 'pro');
  assert.equal(result.fallback, false);
});

test('Max falls back honestly when no stronger model exists', () => {
  const result = execution.resolveExecutionMode({ mode: 'max', providerId: 'p1', models: [standard] });
  assert.equal(result.available, true);
  assert.equal(result.modelId, 'standard');
  assert.equal(result.fallback, true);
  assert.match(result.reason, /not available/i);
});

test('deprecated models are never selected, and Max then falls back', () => {
  const deprecatedPro = { ...pro, tags: ['reasoning', 'deprecated'] };
  const result = execution.resolveExecutionMode({ mode: 'max', providerId: 'p1', models: [mini, standard, deprecatedPro] });
  assert.equal(result.modelId, 'standard');
  assert.equal(result.fallback, true);
});

test('no provider or no models is an explicit refusal, not an invented model', () => {
  const noProvider = execution.resolveExecutionMode({ mode: 'max', providerId: null, models: [pro] });
  assert.equal(noProvider.available, false);
  assert.match(noProvider.reason, /Select a provider/i);

  const noModels = execution.resolveExecutionMode({ mode: 'default', providerId: 'p1', models: [] });
  assert.equal(noModels.available, false);
  assert.match(noModels.reason, /no compatible models/i);
});

test('a model without tools is still a candidate, but tool-capable models win the balance', () => {
  const result = execution.resolveExecutionMode({ mode: 'default', providerId: 'p1', models: [textOnly, mini] });
  assert.equal(result.available, true);
  assert.equal(result.modelId, 'mini');
});

test('the per-build override wins for one build without changing the saved default', () => {
  const selection = execution.resolveAgentSelection({ availableProviderIds: ['a', 'b'], preferredAgentId: 'b', overrideAgentId: 'a' });
  assert.equal(selection, 'a');
  const saved = execution.resolveAgentSelection({ availableProviderIds: ['a', 'b'], preferredAgentId: 'b' });
  assert.equal(saved, 'b');
});

test('the saved default survives when the override is not available', () => {
  const selection = execution.resolveAgentSelection({ availableProviderIds: ['a', 'b'], preferredAgentId: 'b', overrideAgentId: 'missing' });
  assert.equal(selection, 'b');
});

test('with no saved default the first available agent is chosen', () => {
  assert.equal(execution.resolveAgentSelection({ availableProviderIds: ['a', 'b'], preferredAgentId: null }), 'a');
  assert.equal(execution.resolveAgentSelection({ availableProviderIds: [], preferredAgentId: 'b' }), null);
});