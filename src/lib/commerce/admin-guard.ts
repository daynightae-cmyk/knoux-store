import 'server-only';

import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi, resolveBuildOwnerId } from '@/lib/build/api-guard';
import { isBuildOperator } from '@/lib/build/operator';
import { isSameOrigin } from '@/lib/build/generated-project-route';

/**
 * The operator gate for the store's back office.
 *
 * Reads need an allowlisted operator; writes need an allowlisted operator *and*
 * the request's own origin, so a stolen session cookie cannot be replayed from
 * another site. The check reuses the same session, operator allowlist and
 * same-origin primitive the build workspace already relies on, rather than
 * inventing a second authorization system for the store.
 */
export async function requireCommerceOperator(
  request: NextRequest,
  options: { mutate?: boolean } = {},
): Promise<{ denied: Response; ownerId: null } | { denied: null; ownerId: string }> {
  const denied = await guardBuildApi(request, { scope: 'commerce-admin' });
  if (denied) return { denied, ownerId: null };

  if (options.mutate && !isSameOrigin(request)) {
    return {
      denied: NextResponse.json(
        { error: 'cross-origin-denied', message: 'Store writes must be same-origin.' },
        { status: 403, headers: { 'cache-control': 'no-store' } },
      ),
      ownerId: null,
    };
  }

  const ownerId = await resolveBuildOwnerId();
  if (!ownerId || !isBuildOperator(ownerId)) {
    return {
      denied: NextResponse.json(
        { error: 'operator-required', message: 'A signed-in allowlisted operator is required.' },
        { status: 403, headers: { 'cache-control': 'no-store' } },
      ),
      ownerId: null,
    };
  }
  return { denied: null, ownerId };
}

export function noStore(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: { 'cache-control': 'no-store' } });
}
