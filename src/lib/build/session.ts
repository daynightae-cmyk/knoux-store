import { isBuildOperator } from './operator';
import { evaluateBuildAccess } from './deployment';

/**
 * Who is reading this Build page, as far as the server can prove.
 *
 * Read once per request by the Build layout and handed to the client tree. The
 * browser can then skip requests the workspace guard is certain to refuse
 * (workspace facts, provider-os, bridge status, verification, AI projections)
 * instead of leaking 401 answers into the console. It carries no identity, no
 * email and no token, and it changes the behaviour of no API route: every guard
 * stays exactly where it was.
 *
 * `canRead` is the deployment policy itself (`evaluateBuildAccess`): true only
 * on a local checkout or an explicitly public deployment, where the guard lets
 * anonymous reads through. On a hosted deployment (`preview` / `production`,
 * no `KNOUX_BUILD_PUBLIC=1`) anonymous reads are refused with 401, so a guest
 * page renders its sign-in state without firing a request that cannot succeed.
 */
export type BuildSessionState = {
  authenticated: boolean;
  operator: boolean;
  /** The guard policy would allow this visitor to read the workspace (local or explicitly public). */
  canRead: boolean;
};

export function buildSessionState(
  authenticated: boolean,
  operator: boolean,
  env: Record<string, string | undefined> = process.env,
): BuildSessionState {
  const allowed = evaluateBuildAccess(env).allowed;
  return { authenticated, operator, canRead: allowed || authenticated };
}

/**
 * Playwright-only operator seam.
 *
 * The Browser job serves a production-like deployment (`VERCEL_ENV=production`),
 * where a visitor without a Supabase session gets `canRead: false` so the guest
 * page never fires a guarded request. Fixture-driven UI specs intercept the
 * guarded `/api/build/*` requests inside the browser and need the page to issue
 * them. `playwright.config.ts` starts the test server with
 * `KNOUX_E2E_OPERATOR=1`; only when the *server process itself* carries that
 * flag does this cookie grant the client session. A deployed host never sets
 * it, and no API guard reads it: the guard still answers 401 to every request
 * the browser does not intercept, and the anonymous-refusal specs never set
 * the cookie.
 */
const E2E_OPERATOR_COOKIE = 'knoux-e2e-operator';

export async function readBuildSession(env: Record<string, string | undefined> = process.env): Promise<BuildSessionState> {
  const anonymous = buildSessionState(false, false, env);
  try {
    // `defaultSessionLookup()` (api-guard) skips Supabase when no auth cookie
    // exists; this mirrors that gate so a cookie-less request costs no identity
    // round-trip and still reports the deployment's read policy.
    const { cookies } = await import('next/headers');
    const store = await cookies();
    if (env.KNOUX_E2E_OPERATOR === '1' && store.get(E2E_OPERATOR_COOKIE)?.value === '1') {
      return { authenticated: true, operator: false, canRead: true };
    }
    const hasSessionCookie = store.getAll().some(
      (cookie) => /^sb-.+-auth-token(?:\.\d+)?$/.test(cookie.name) && cookie.value.length > 0,
    );
    if (!hasSessionCookie) return anonymous;
    const { createClient } = await import('../supabase/server');
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    const ownerId = error || !data?.user ? null : data.user.id;
    if (!ownerId) return anonymous;
    return buildSessionState(true, isBuildOperator(ownerId, env), env);
  } catch {
    // An unreachable identity provider is not an authenticated visitor.
    return anonymous;
  }
}
