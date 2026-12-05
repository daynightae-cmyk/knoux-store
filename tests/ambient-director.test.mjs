import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const director = await loadTypeScript('../src/lib/motion/ambient-director.ts');
const { buildReducer, initialBuildState } = await loadTypeScript('../src/lib/build/workspace-state.ts');

const sample = (fps, at) => ({ fps, at });

test('the ambient governor reads a host that cannot afford motion before it measures anything', () => {
  // The decision function is pure; the host reading happens in the browser.
  assert.equal(director.ambientLevel(), 'full');
  assert.equal(director.AMBIENT_EVENT, 'knoux:ambient');
});

test('the visitor\'s own preference is the ceiling, and it outranks the host', () => {
  assert.equal(director.ambientCeiling({ reducedMotion: true, cores: 32, memory: 16 }), 'still');
  assert.equal(director.ambientCeiling({ reducedMotion: false, cores: 2, memory: 8 }), 'calm');
  assert.equal(director.ambientCeiling({ reducedMotion: false, cores: 16, memory: 8 }), 'full');
});

test('a modest host is never promoted above the ceiling, and an unknown host is not judged', () => {
  // One or two processors, or two gigabytes of memory or less: the first
  // measurement window can look healthy on a host that cannot hold it, and
  // the visitor pays for that in the frame they are waiting for.
  assert.equal(director.ambientCeiling({ reducedMotion: false, cores: 1, memory: 8 }), 'calm');
  assert.equal(director.ambientCeiling({ reducedMotion: false, cores: 16, memory: 2 }), 'calm');
  // A host that does not report its size is not judged by it.
  assert.equal(director.ambientCeiling({ reducedMotion: false, cores: 0, memory: 0 }), 'full');
  // Unknown cores but ample memory: not downgraded for an unknown core count.
  assert.equal(director.ambientCeiling({ reducedMotion: false, cores: 0, memory: 8 }), 'full');
  // Ample cores but unknown memory: not downgraded for an unknown memory size.
  assert.equal(director.ambientCeiling({ reducedMotion: false, cores: 8, memory: 0 }), 'full');
  // The ceiling bounds the atmosphere; it never raises it, and a host that
  // is measured to be slow may still be brought down to still.
  assert.equal(director.capToCeiling('full', 'calm'), 'calm');
  assert.equal(director.capToCeiling('calm', 'calm'), 'calm');
  assert.equal(director.capToCeiling('still', 'calm'), 'still');
  assert.equal(director.capToCeiling('full', 'full'), 'full');
  assert.equal(director.capToCeiling('calm', 'full'), 'calm');
});

test('one sample is never enough to move the atmosphere', () => {
  assert.equal(director.decideAmbientLevel('calm', [sample(60, 0)], 1000), 'calm');
});

test('a healthy host is promoted to the full atmosphere', () => {
  const samples = [sample(58, 0), sample(61, 1300)];
  assert.equal(director.decideAmbientLevel('calm', samples, 2600), 'full');
});

test('a tight host loses the expensive decoration before it loses the composition', () => {
  const samples = [sample(18, 0), sample(16, 1300)];
  assert.equal(director.decideAmbientLevel('full', samples, 2600), 'calm');
  assert.equal(director.decideAmbientLevel('calm', samples, 2600), 'calm');
});

test('a host that cannot hold a frame rate at all is brought to a still page', () => {
  const samples = [sample(7, 0), sample(5, 1300)];
  assert.equal(director.decideAmbientLevel('calm', samples, 2600), 'still');
  assert.equal(director.decideAmbientLevel('still', samples, 2600), 'still');
});

test('a host in the middle keeps what it has', () => {
  const samples = [sample(31, 0), sample(29, 1300)];
  assert.equal(director.decideAmbientLevel('calm', samples, 2600), 'calm');
  assert.equal(director.decideAmbientLevel('full', samples, 2600), 'full');
});

test('the router\'s answer is a decision, never a selection', () => {
  const selected = {
    ...initialBuildState,
    ai: { ...initialBuildState.ai, routingMode: 'auto', providerId: 'openai', modelId: 'gpt-5' },
  };
  const answered = buildReducer(selected, {
    type: 'routing/resolved',
    routing: { task: 'general', mode: 'auto', providerId: null, modelId: null, reason: [], status: 'unavailable', blocker: 'No provider is configured.' },
  });
  // The router answering "nothing" must not empty the visitor's selection.
  assert.equal(answered.ai.providerId, 'openai');
  assert.equal(answered.ai.modelId, 'gpt-5');
  assert.equal(answered.ai.routing.status, 'unavailable');
  assert.equal(answered.ai.routing.blocker, 'No provider is configured.');
});

test('the routing decision cannot feed itself: answering never changes the request', () => {
  // The request storm was this: the router's answer became the next
  // request's input, and the two traded the provider back and forth.
  let state = {
    ...initialBuildState,
    ai: { ...initialBuildState.ai, routingMode: 'auto', providerId: 'openai', modelId: null },
  };
  const answers = [
    { task: 'general', mode: 'auto', providerId: null, modelId: null, reason: [], status: 'unavailable', blocker: 'No provider is configured.' },
    { task: 'general', mode: 'auto', providerId: 'openai', modelId: 'gpt-5', reason: [], status: 'resolved', blocker: null },
  ];
  for (const routing of answers) {
    state = buildReducer(state, { type: 'routing/resolved', routing });
  }
  // Ten more answers, alternating, must not move the selection at all.
  for (let index = 0; index < 10; index += 1) {
    state = buildReducer(state, { type: 'routing/resolved', routing: answers[index % 2] });
  }
  assert.equal(state.ai.providerId, 'openai');
  assert.equal(state.ai.modelId, null);
  assert.equal(state.ai.routing.status, 'resolved');
});
