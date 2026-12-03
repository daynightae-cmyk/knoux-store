import test from 'node:test';
import assert from 'node:assert/strict';
import { enableTypeScriptResolution } from './load.mjs';

enableTypeScriptResolution();

const stateModule = await import('../src/lib/build/workspace-state.ts');
const { buildReducer, initialBuildState } = stateModule;

/**
 * Build and Preview are one state tree.
 *
 * These assertions exist because a preview that keeps its own copy of viewport,
 * agent or mode is exactly how the two panes silently disagree. Every change
 * below is applied to the single reducer that both surfaces read.
 */

test('execution mode, agent selection and preview viewport live in one state', () => {
  let state = initialBuildState;
  assert.equal(state.ai.executionMode, 'default');
  assert.equal(state.preview.viewport.id, 'laptop');

  state = buildReducer(state, { type: 'ai/execution-mode', mode: 'max' });
  assert.equal(state.ai.executionMode, 'max');

  state = buildReducer(state, { type: 'ai/selection', providerId: 'openai', modelId: 'gpt-max' });
  assert.equal(state.ai.providerId, 'openai');
  assert.equal(state.ai.modelId, 'gpt-max');

  state = buildReducer(state, {
    type: 'preview/viewport',
    viewport: { id: 'mobile', label: 'MOBILE', width: 390, height: 844 },
  });
  assert.equal(state.preview.viewport.id, 'mobile');
  assert.equal(state.preview.viewport.width, 390);

  // The preview change did not fork a second copy of the build configuration.
  assert.equal(state.ai.executionMode, 'max');
  assert.equal(state.ai.providerId, 'openai');
});

test('the saved default agent is separate from the per-build provider selection', () => {
  let state = initialBuildState;
  state = buildReducer(state, { type: 'ai/default-agent', agentId: 'anthropic' });
  state = buildReducer(state, { type: 'ai/selection', providerId: 'openai', modelId: 'gpt-standard' });
  assert.equal(state.ai.defaultAgentId, 'anthropic', 'the saved default is unchanged by an override');
  assert.equal(state.ai.providerId, 'openai', 'the build override is the provider actually used');
});

test('preferences accept only known execution modes and stay backward-compatible', async () => {
  const preferences = await import('../src/lib/build/preferences.ts');
  const execution = await import('../src/lib/build/execution-mode.ts');

  for (const mode of ['default', 'max']) {
    assert.equal(preferences.parsePreferences({ executionMode: mode }).executionMode, mode);
    assert.equal(execution.isExecutionMode(mode), true);
  }

  for (const bad of ['turbo', '', 'DEFAULT', 1, 0, true, null, undefined, {}, [], Number.NaN]) {
    assert.equal(preferences.parsePreferences({ executionMode: bad }).executionMode, 'default', `rejects ${String(bad)}`);
    assert.equal(execution.isExecutionMode(bad), false, `guard rejects ${String(bad)}`);
  }

  assert.equal(preferences.parsePreferences({}).executionMode, 'default');
  assert.equal(preferences.parsePreferences(null).executionMode, 'default');
  assert.equal(preferences.parsePreferences(42).executionMode, 'default');
  assert.equal(preferences.parsePreferences('max').executionMode, 'default');

  // A preferences object saved before execution modes existed stays usable.
  const legacy = preferences.parsePreferences({ compact: true, viewport: 'tablet', density: 'low' });
  assert.equal(legacy.compact, true);
  assert.equal(legacy.viewport, 'tablet');
  assert.equal(legacy.density, 'low');
  assert.equal(legacy.executionMode, 'default');
  assert.equal(legacy.defaultAgentId, null);

  // A saved value survives; a non-string agent id is refused.
  const saved = preferences.parsePreferences({ executionMode: 'max', defaultAgentId: 'anthropic', viewport: 'phone' });
  assert.equal(saved.executionMode, 'max');
  assert.equal(saved.defaultAgentId, 'anthropic');
  assert.equal(saved.viewport, 'phone');
  assert.equal(preferences.parsePreferences({ defaultAgentId: 42 }).defaultAgentId, null);
});