import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const { buildSessionState } = await loadTypeScript('../src/lib/build/session.ts');

/*
 * The server hands the client one proven session fact per request so that a
 * guest page can skip guarded reads the API guard is certain to refuse (P5:
 * console 401 spam on 32 build routes). The policy is the guard's own
 * `evaluateBuildAccess`; these tests pin that the two can never disagree.
 */
test('hosted anonymous readers get canRead=false: the guard answers 401 on every workspace read', () => {
  const hosted = buildSessionState(false, false, { NODE_ENV: 'production' });
  assert.deepEqual(hosted, { authenticated: false, operator: false, canRead: false });
  assert.equal(buildSessionState(false, false, { VERCEL_ENV: 'preview' }).canRead, false);
  assert.equal(buildSessionState(false, false, { KNOUX_BUILD_ENVIRONMENT: 'production' }).canRead, false);
});

test('local checkout and explicitly public deployments allow anonymous reads', () => {
  assert.equal(buildSessionState(false, false, { KNOUX_BUILD_ENVIRONMENT: 'local' }).canRead, true);
  assert.equal(buildSessionState(false, false, { KNOUX_BUILD_PUBLIC: '1' }).canRead, true);
  assert.equal(buildSessionState(true, true, { NODE_ENV: 'production' }).canRead, true);
  assert.deepEqual(buildSessionState(true, true, { NODE_ENV: 'production' }), { authenticated: true, operator: true, canRead: true });
});

test('operator is independent of canRead: an authenticated non-operator still reads but cannot run operator actions', () => {
  const member = buildSessionState(true, false, { NODE_ENV: 'production' });
  assert.deepEqual(member, { authenticated: true, operator: false, canRead: true });
});
