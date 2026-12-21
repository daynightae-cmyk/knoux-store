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

test('Vercel preview OAuth uses the stable branch hostname before the protected deployment hostname', () => {
  withEnv({
    VERCEL_ENV: 'preview',
    VERCEL_BRANCH_URL: 'knoux-store-git-fix-auth-callback-public-origin-vv-f7a2799f.vercel.app',
    VERCEL_URL: 'knoux-store-9iyz9ba55-vv-f7a2799f.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'knoux.store',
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

    assert.equal(origin, 'https://knoux-store-git-fix-auth-callback-public-origin-vv-f7a2799f.vercel.app');
    assert.equal(authCallbackOrigin(request, origin), origin);
    assert.equal(authCallbackUrl(request, '/build/proof-lab', origin).href, origin + '/build/proof-lab');
  });
});

test('Vercel preview falls back to the deployment hostname when no branch alias is exposed', () => {
  withEnv({
    VERCEL_ENV: 'preview',
    VERCEL_BRANCH_URL: undefined,
    VERCEL_URL: 'knoux-store-preview.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'knoux.store',
    NEXT_PUBLIC_SITE_URL: 'https://knoux.store',
  }, () => {
    assert.equal(configuredAuthOrigin(), 'https://knoux-store-preview.vercel.app');
  });
});

test('Vercel preview falls back to the canonical production domain instead of localhost', () => {
  withEnv({
    VERCEL_ENV: 'preview',
    VERCEL_BRANCH_URL: undefined,
    VERCEL_URL: undefined,
    VERCEL_PROJECT_PRODUCTION_URL: 'knoux.store',
    NEXT_PUBLIC_SITE_URL: undefined,
  }, () => {
    assert.equal(configuredAuthOrigin(), 'https://knoux.store');
  });
});

test('Vercel production OAuth uses the canonical custom domain', () => {
  withEnv({
    VERCEL_ENV: 'production',
    VERCEL_URL: 'knoux-store-deployment.vercel.app',
    VERCEL_BRANCH_URL: 'knoux-store-git-main.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'knoux-store.vercel.app',
    NEXT_PUBLIC_SITE_URL: 'https://knoux.store',
  }, () => {
    assert.equal(configuredAuthOrigin(), 'https://knoux.store');
  });
});

test('Vercel production uses the Vercel production domain when no site URL is configured', () => {
  withEnv({
    VERCEL_ENV: 'production',
    VERCEL_URL: 'knoux-store-deployment.vercel.app',
    VERCEL_BRANCH_URL: 'knoux-store-git-main.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'knoux.store',
    NEXT_PUBLIC_SITE_URL: undefined,
  }, () => {
    assert.equal(configuredAuthOrigin(), 'https://knoux.store');
  });
});

test('Vercel production falls back to the canonical KNOUX domain when no Vercel URL is configured', () => {
  withEnv({
    VERCEL_ENV: 'production',
    VERCEL_URL: undefined,
    VERCEL_BRANCH_URL: undefined,
    VERCEL_PROJECT_PRODUCTION_URL: undefined,
    NEXT_PUBLIC_SITE_URL: undefined,
  }, () => {
    assert.equal(configuredAuthOrigin(), 'https://knoux.store');
  });
});

test('non-Vercel production uses the canonical site instead of localhost', () => {
  withEnv({
    NODE_ENV: 'production',
    VERCEL_ENV: undefined,
    VERCEL_URL: undefined,
    VERCEL_BRANCH_URL: undefined,
    VERCEL_PROJECT_PRODUCTION_URL: undefined,
    NEXT_PUBLIC_SITE_URL: 'https://knoux.store',
  }, () => {
    const request = new Request('http://localhost:3000/auth/callback?code=proof');
    const origin = configuredAuthOrigin();

    assert.equal(origin, 'https://knoux.store');
    assert.equal(authCallbackOrigin(request, origin), 'https://knoux.store');
    assert.equal(authCallbackUrl(request, '/build/apps', origin).href, 'https://knoux.store/build/apps');
  });
});

test('local development uses the local request origin and ignores forwarded host headers', () => {
  withEnv({
    VERCEL_ENV: undefined,
    VERCEL_URL: undefined,
    VERCEL_BRANCH_URL: undefined,
    VERCEL_PROJECT_PRODUCTION_URL: undefined,
    NEXT_PUBLIC_SITE_URL: undefined,
  }, () => {
    const request = new Request('http://localhost:3001/auth/callback?code=proof', {
      headers: { 'x-forwarded-host': 'attacker.example', 'x-forwarded-proto': 'https' },
    });

    assert.equal(configuredAuthOrigin(), undefined);
    assert.equal(authCallbackOrigin(request), 'http://localhost:3001');
    assert.equal(authCallbackUrl(request, '/build/proof-lab').href, 'http://localhost:3001/build/proof-lab');
  });
});

test('a configured local site URL is respected in local development', () => {
  withEnv({
    VERCEL_ENV: undefined,
    VERCEL_URL: undefined,
    VERCEL_BRANCH_URL: undefined,
    VERCEL_PROJECT_PRODUCTION_URL: undefined,
    NEXT_PUBLIC_SITE_URL: 'http://localhost:3001',
  }, () => {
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
