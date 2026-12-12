import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTypeScript } from './load.mjs';

const { authCallbackOrigin, authCallbackUrl, configuredAuthOrigin } = await loadTypeScript('../src/lib/auth/callback-origin.ts');

function withEnv(values, run) {
  const previous = Object.fromEntries(Object.keys(values).map((key) => [key, process.env[key]]));
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    run();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test('Vercel preview OAuth uses the deployment hostname, never forwarded request headers', () => {
  withEnv({
    VERCEL_ENV: 'preview',
    VERCEL_URL: 'knoux-store-git-fix-auth.vercel.app',
    NEXT_PUBLIC_SITE_URL: 'https://knoux.store',
  }, () => {
    const request = new Request('http://localhost:3000/auth/callback?code=proof', {
      headers: {
        host: 'localhost:3000',
        'x-forwarded-host': 'attacker.example',
        'x-forwarded-proto': 'https',
      },
    });
    const origin = configuredAuthOrigin();

    assert.equal(origin, 'https://knoux-store-git-fix-auth.vercel.app');
    assert.equal(authCallbackOrigin(request, origin), origin);
    assert.equal(authCallbackUrl(request, '/build/proof-lab', origin).href, origin + '/build/proof-lab');
  });
});

test('Vercel production OAuth uses the canonical custom domain', () => {
  withEnv({
    VERCEL_ENV: 'production',
    VERCEL_URL: 'knoux-store-deployment.vercel.app',
    NEXT_PUBLIC_SITE_URL: 'https://knoux.store',
  }, () => {
    assert.equal(configuredAuthOrigin(), 'https://knoux.store');
  });
});

test('Vercel production falls back to the canonical KNOUX domain when no site URL is configured', () => {
  withEnv({
    VERCEL_ENV: 'production',
    VERCEL_URL: 'knoux-store-deployment.vercel.app',
    NEXT_PUBLIC_SITE_URL: undefined,
  }, () => {
    assert.equal(configuredAuthOrigin(), 'https://knoux.store');
  });
});

test('local development uses the local request origin and ignores forwarded host headers', () => {
  withEnv({ VERCEL_ENV: undefined, VERCEL_URL: undefined, NEXT_PUBLIC_SITE_URL: undefined }, () => {
    const request = new Request('http://localhost:3001/auth/callback?code=proof', {
      headers: { 'x-forwarded-host': 'attacker.example', 'x-forwarded-proto': 'https' },
    });

    assert.equal(configuredAuthOrigin(), undefined);
    assert.equal(authCallbackOrigin(request), 'http://localhost:3001');
    assert.equal(authCallbackUrl(request, '/build/proof-lab').href, 'http://localhost:3001/build/proof-lab');
  });
});

test('a configured local site URL is respected in local development', () => {
  withEnv({ VERCEL_ENV: undefined, VERCEL_URL: undefined, NEXT_PUBLIC_SITE_URL: 'http://localhost:3001' }, () => {
    assert.equal(configuredAuthOrigin(), 'http://localhost:3001');
  });
});

test('callback URL refuses an absolute off-origin destination', () => {
  const request = new Request('http://localhost:3000/auth/callback');
  assert.throws(() => authCallbackUrl(request, 'https://evil.example/path'), /public request origin/);
});

test('invalid configured origins fall back to the request origin', () => {
  const request = new Request('http://localhost:3000/auth/callback');
  assert.equal(authCallbackOrigin(request, 'javascript:alert(1)'), 'http://localhost:3000');
});
