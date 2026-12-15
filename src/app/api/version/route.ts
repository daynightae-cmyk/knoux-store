import { NextResponse } from 'next/server';

/**
 * Deployment provenance (WP-R12 / F-T14-002).
 *
 * Answers one question without secrets: which commit and branch is this
 * deployment serving, and when was it built? Vercel's git deployments expose
 * VERCEL_GIT_COMMIT_SHA / VERCEL_GIT_COMMIT_REF to the running function;
 * scripts/build.mjs fills the inlined KNOUX_BUILD_* / BUILD_TIMESTAMP
 * fallbacks (see next.config.mjs `env`) for local and CLI builds.
 *
 * `force-dynamic` so the values are read from the running deployment rather
 * than frozen into a static response.
 */
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(
    {
      commit: process.env.VERCEL_GIT_COMMIT_SHA || process.env.KNOUX_BUILD_COMMIT || 'unknown',
      branch: process.env.VERCEL_GIT_COMMIT_REF || process.env.KNOUX_BUILD_BRANCH || 'unknown',
      buildTime: process.env.BUILD_TIMESTAMP || 'unknown',
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}
