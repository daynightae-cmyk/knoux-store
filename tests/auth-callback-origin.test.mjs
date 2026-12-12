import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const { authCallbackOrigin, authCallbackUrl } = await loadTypeScript('../src/lib/auth/callback-origin.ts');

test('OAuth callback uses the browser-facing origin when Next receives an internal localhost URL', () => {
  const request = new Request('http://localhost:3000/auth/callback?code=proof', {
    headers: {
      host: 'localhost:3000',
      'x-forwarded-host': 'knoux.store',
      'x-forwarded-proto': 'https',
    },
  });

  assert.equal(authCallbackOrigin(request), 'https://knoux.store');
  assert.equal(authCallbackUrl(request, '/build/proof-lab').href, 'https://knoux.store/build/proof-lab');
  assert.equal(
    authCallbackUrl(request, '/login?error=oauth_callback_failed').href,
    'https://knoux.store/login?error=oauth_callback_failed',
  );
});

test('OAuth callback falls back to the request origin when no proxy headers exist', () => {
  const request = new Request('https://knoux.store/auth/callback?code=proof');

  assert.equal(authCallbackOrigin(request), 'https://knoux.store');
  assert.equal(authCallbackUrl(request, '/account').href, 'https://knoux.store/account');
});

test('OAuth callback replaces an internal localhost host with the configured public origin', () => {
  const request = new Request('http://localhost:3000/auth/callback?code=proof', {
    headers: { host: 'localhost:3000' },
  });

  assert.equal(authCallbackOrigin(request, 'https://knoux.store'), 'https://knoux.store');
  assert.equal(
    authCallbackUrl(request, '/build/proof-lab', 'https://knoux.store').href,
    'https://knoux.store/build/proof-lab',
  );
});

test('a trusted forwarded public host takes precedence over the configured canonical origin', () => {
  const request = new Request('http://localhost:3000/auth/callback?code=proof', {
    headers: { host: 'localhost:3000', 'x-forwarded-host': 'knoux.store', 'x-forwarded-proto': 'https' },
  });

  assert.equal(authCallbackOrigin(request, 'https://preview.knoux.store'), 'https://knoux.store');
});

test('OAuth callback refuses an absolute off-origin destination', () => {
  const request = new Request('http://localhost:3000/auth/callback', {
    headers: {
      'x-forwarded-host': 'knoux.store',
      'x-forwarded-proto': 'https',
    },
  });

  assert.throws(() => authCallbackUrl(request, 'https://evil.example/path'), /public request origin/);
});

test('canonical deployment origin replaces an internal loopback origin when proxy headers are absent', () => {
  const request = new Request('http://localhost:3000/auth/callback', {
    headers: { host: 'localhost:3000' },
  });

  assert.equal(authCallbackOrigin(request, 'https://knoux.store'), 'https://knoux.store');
  assert.equal(
    authCallbackUrl(request, '/build/proof-lab', 'https://knoux.store').href,
    'https://knoux.store/build/proof-lab',
  );
});

test('a forwarded preview deployment wins over the canonical production fallback', () => {
  const request = new Request('http://localhost:3000/auth/callback', {
    headers: {
      'x-forwarded-host': 'knoux-preview.vercel.app',
      'x-forwarded-proto': 'https',
    },
  });

  assert.equal(authCallbackOrigin(request, 'https://knoux.store'), 'https://knoux-preview.vercel.app');
  assert.equal(
    authCallbackUrl(request, '/build/proof-lab', 'https://knoux.store').href,
    'https://knoux-preview.vercel.app/build/proof-lab',
  );
});
