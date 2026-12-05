/**
 * The routing request.
 *
 * The workspace asks the canonical router one question: which provider and
 * which model should this task use. The answer is displayed, and the answer
 * is not allowed to become the next question -- that loop was the request
 * storm, and the reducer's half of it is locked in
 * `tests/ambient-director.test.mjs`.
 *
 * This file locks the other half: how often the question is asked, and what
 * happens to an answer that arrives late.
 *
 * The rule is one request per distinct question. The question is the query
 * the router is asked together with the catalogue the answer depends on --
 * the same query against a different catalogue can have a different answer,
 * so the catalogue is part of the key.
 *
 * The request is not cancelled when the shell re-renders. A cancelled request
 * is a failed request, it is written to the network log of every Build page,
 * and it was paid for by every visitor of every Build route. An answer that
 * arrives after a newer question was asked is dropped instead, which is what
 * the cancellation was protecting against.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'path';
import { root } from './helpers.mjs';

const source = readFileSync(join(root, 'src/components/build/workspace/KnouxBuildWorkspace.tsx'), 'utf8');

/** The routing effect, as the source writes it. */
const routing = source.slice(source.indexOf('function useRuntimeRouting'));

test('the question is the query together with the catalogue it is asked against', () => {
  // The same query against a different catalogue is a different question.
  assert.match(routing, /const catalogue = selected \?/);
  assert.match(routing, /selected\.models\.map\(\(model\) => model\.id\)\.join\(','\)/);
  assert.match(routing, /const key = `\$\{query\}\|\$\{catalogue\}`/);
  // And the same question is asked once.
  assert.match(routing, /if \(asked\.current === key\) return;/);
  assert.match(routing, /asked\.current = key;/);
});

test('the routing request is never cancelled by a re-render', () => {
  // No abort controller, no aborted signal, no cleanup that forgets the
  // question. The request is allowed to finish.
  assert.doesNotMatch(routing, /AbortController/);
  assert.doesNotMatch(routing, /signal:/);
  assert.doesNotMatch(routing, /controller\.abort\(\)/);
  assert.doesNotMatch(routing, /asked\.current = null/);
});

test('an answer that arrives after a newer question is dropped', () => {
  // The key is compared before the answer is used, in both directions: the
  // resolved answer and the refusal.
  const dispatches = [...routing.matchAll(/dispatch\(\{ type: 'routing\/resolved'/g)];
  assert.equal(dispatches.length, 2);
  assert.match(routing, /if \(!mounted\.current \|\| asked\.current !== key\) return;/);
  // And the shell knows whether it is still on screen.
  assert.match(routing, /const mounted = useRef\(true\)/);
  assert.match(routing, /mounted\.current = false/);
});

test('automatic mode does not carry the provider and the model it is supposed to choose', () => {
  // Carrying them would not change the router's answer; it would make the
  // answer an input to the next question.
  assert.match(routing, /if \(routingMode === 'manual'\) \{/);
  assert.match(routing, /if \(providerId\) params\.set\('provider', providerId\);/);
  assert.match(routing, /if \(modelId\) params\.set\('model', modelId\);/);
});

test('a router that cannot be read is reported as unavailable, never substituted', () => {
  assert.match(routing, /status: 'unavailable'/);
  assert.match(routing, /No catalog fallback was substituted\./);
});
