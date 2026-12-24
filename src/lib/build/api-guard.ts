/**
 * The workspace guard — transport only.
 *
 * The decision itself lives in `deployment.ts`, which has no imports and is
 * therefore executable in a test. This file does the part that needs a
 * framework: it turns a decision into an HTTP response, and it verifies a
 * Supabase session.
 *
 * Every `/api/build/*` handler calls `guardBuildApi` before it constructs an
 * adapter. The guard returns either `null` — proceed — or a finished
 * `Response` to return verbatim. Handing back a finished response is
 * deliberate: a handler cannot accidentally proceed past a denial by forgetting
 * to branch on a boolean.
 *
 * Server-only.
 */

import { NextResponse } from 'next/server';
import { providerRuntimeContext } from '../ai/provider-os/runtime-context';
import { BUILD_API_DENIED, DENIAL_MESSAGE, authorizeBuildAccess, evaluateBuildAccess } from './deployment';
import { clientAddress, rateLimit } from '../http/rate-limit';

type SessionLookup = () => Promise<{ id: string } | null>;

async function defaultSessionLookup(): Promise<{ id: string } | null> {
  // A session cookie is the only credential `getUser()` can read here; without
  // one the auth round-trip is a guaranteed null that still costs a network
  // call (seconds on a cold connection). Skip it when no auth cookie exists.
  const { cookies } = await import('next/headers');
  const store = await cookies();
  const hasSessionCookie = store.getAll().some(
    (cookie) => /^sb-.+-auth-token(?:\.\d+)?$/.test(cookie.name) && cookie.value.length > 0,
  );
  if (!hasSessionCookie) return null;
  // Imported lazily so the policy in `deployment` can be exercised without
  // pulling in the Supabase client and its `cookies()` requirement.
  const { createClient } = await import('../supabase/server');
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return null;
  return { id: data.user.id };
}

/**
 * The authenticated owner's id, or null.
 *
 * `guardBuildApi` proves a session exists; this returns who it belongs to, for
 * the routes that must scope their work to one owner (anything reading or
 * writing owner-scoped rows, such as bridge pairing records).
 *
 * Returns null when there is no session or the identity provider cannot be
 * reached — the same answer in both cases, so a caller cannot probe the provider.
 */
export async function resolveBuildOwnerId(
  session: SessionLookup = defaultSessionLookup,
): Promise<string | null> {
  try {
    const user = await session();
    return user?.id ?? null;
  } catch {
    return null;
  }
}

export async function guardBuildApi(
  request: Request,
  options: {
    scope: string;
    session?: SessionLookup;
    env?: Record<string, string | undefined>;
  } = { scope: 'build' },
): Promise<Response | null> {
  if (providerRuntimeContext()?.authorizedRequest === request) return null;
  // Any mutating workspace call may have changed the tree on disk. Drop the
  // slower-window facts now rather than letting the next read answer stale.
  const method = (request.method ?? 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') invalidateSlowFacts();
  const env = options.env ?? process.env;
  const access = evaluateBuildAccess(env);

  /**
   * One refusal, one shape.
   *
   * There are two ways to be refused — the deployment demands a session and
   * there is none, or the deployment demands a session and the identity
   * provider could not confirm one — and they are the same answer to the
   * caller. Returning two different bodies for one condition would make the
   * response a signal about the server's internals rather than about the
   * caller, and would let a client branch on which path it took.
   */
  const refuse = (message: string) =>
    NextResponse.json(
      { error: BUILD_API_DENIED, message, scope: options.scope, authenticated: false },
      { status: 401, headers: { 'cache-control': 'no-store' } },
    );

  if (access.allowed) {
    return null;
  }

  const lookup = options.session ?? defaultSessionLookup;
  let user: { id: string } | null = null;
  try {
    user = await lookup();
  } catch {
    // An identity provider that cannot be reached is not an authenticated
    // visitor. Failing closed here is the whole point of the check.
    user = null;
  }

  const authorized = authorizeBuildAccess(env, user?.id ?? null);
  if (!authorized.allowed || authorized.reason !== 'authenticated') {
    return refuse(DENIAL_MESSAGE);
  }

  const limit = rateLimit(`${options.scope}:${authorized.userId}:${clientAddress(request.headers)}`);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: 'build-workspace-rate-limited',
        message: 'Too many workspace reads. Wait a moment and try again.',
        scope: options.scope,
      },
      {
        status: 429,
        headers: { 'cache-control': 'no-store', 'retry-after': String(limit.retryAfterSeconds) },
      },
    );
  }

  return null;
}

/* ------------------------------------------------------------------- caching */

type CacheEntry = { expiresAt: number; value: Promise<unknown> };

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15_000;
const CACHE_MAX = 64;

/**
 * Per-kind windows: a source-tree walk costs seconds, while a Git read costs
 * hundreds of milliseconds and must stay fresher. The windows are deliberately
 * still short, and `invalidateSlowFacts()` clears them the moment the workspace
 * knows the tree changed (a generation wrote files), so a refresh after a real
 * edit never answers from a stale walk.
 */
const SLOW_TTL_MS = 60_000;
/** Git state must stay fresher than the tree walk; a refresh should see a new commit. */
const GIT_TTL_MS = 5_000;

export function invalidateSlowFacts(): void {
  for (const key of [...cache.keys()]) {
    if (key.startsWith('slow:')) cache.delete(key);
  }
}

/**
 * A very short response cache.
 *
 * The expensive reads are read-only and identical for every caller, so
 * answering the tenth request in the same fifteen seconds from memory instead
 * of re-walking the tree is a correctness-preserving saving. The window is
 * deliberately short: a developer pressing refresh must see their own edit.
 *
 * The pending promise is the cached value, not its result. A workspace shell
 * asks for the project, the environment and the Git state at once, so several
 * callers can miss the cache within the same millisecond; caching the promise
 * makes them share one walk instead of starting one each. The window is
 * measured from the moment the answer was produced, so a slow read is not
 * already stale by the time it is stored, and a failed read is never cached.
 */
export async function withShortCache<T>(
  key: string,
  produce: () => Promise<T>,
  now = Date.now(),
): Promise<T> {
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now) return hit.value as Promise<T>;

  const pending = produce();
  cache.set(key, { expiresAt: Number.POSITIVE_INFINITY, value: pending });
  try {
    const value = await pending;
    if (cache.size >= CACHE_MAX) {
      const oldest = [...cache.entries()].sort((a, b) => a[1].expiresAt - b[1].expiresAt)[0];
      if (oldest) cache.delete(oldest[0]);
    }
    const ttl = key.startsWith('slow:') ? SLOW_TTL_MS : key.startsWith('git:') ? GIT_TTL_MS : CACHE_TTL_MS;
    cache.set(key, { expiresAt: Date.now() + ttl, value: Promise.resolve(value) });
    return value;
  } catch (error) {
    // A failed read is not an answer. Nothing about it may be cached.
    if (cache.get(key)?.value === pending) cache.delete(key);
    throw error;
  }
}

export function resetCache(): void {
  cache.clear();
}
