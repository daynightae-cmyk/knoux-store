import { NextResponse } from 'next/server';
import { getEngineDashboard, getEngineRuns } from '@/lib/proof-lab/engine';
import { getProofLabUser } from '@/lib/proof-lab/session';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'cache-control': 'no-store' } as const;

/**
 * A ledger fingerprint for the live dashboard. It exposes no engine detail and
 * no identity: three counts and the newest run's identifier. The route is
 * gated on the same verified Supabase user the pages use, so it is not an
 * anonymous window into the evaluation ledger.
 */
export async function GET() {
  const user = await getProofLabUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401, headers: NO_STORE });
  }

  try {
    const [dashboard, runs] = await Promise.all([getEngineDashboard(), getEngineRuns(100)]);
    const latest = runs[0] ?? null;
    const evaluated = runs.filter((run) => run.verdict === 'PASS' || run.verdict === 'FAIL').length;

    return NextResponse.json(
      {
        available: true,
        total: dashboard.counts.total,
        evaluated,
        latestRunId: latest?.run_id ?? null,
        latestState: latest?.state ?? null,
        signature: [dashboard.counts.total, evaluated, latest?.run_id ?? '', latest?.state ?? ''].join(':'),
      },
      { headers: NO_STORE },
    );
  } catch {
    return NextResponse.json(
      { available: false, signature: 'offline' },
      { status: 200, headers: NO_STORE },
    );
  }
}
