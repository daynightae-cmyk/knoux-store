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

test('preferences round-trip the execution mode and default agent', async () => {
  const preferences = await import('../src/lib/build/preferences.ts');
  const parsed = preferences.parsePreferences({
    executionMode: 'max',
    defaultAgentId: 'anthropic',
    viewport: 'phone',
  });
  assert.equal(parsed.executionMode, 'max');
  assert.equal(parsed.defaultAgentId, 'anthropic');
  assert.equal(parsed.viewport, 'phone');

  const malformed = preferences.parsePreferences({ executionMode: 'turbo', defaultAgentId: 42 });
  assert.equal(malformed.executionMode, 'default');
  assert.equal(malformed.defaultAgentId, null);
});