import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi } from '@/lib/build/api-guard';
import { checkRequestOrigin, publicRequestOrigin } from '@/lib/contact/intake-guard';
import { FreeUniverseStorageError, latestScanRun, syncCatalogue } from '@/lib/free-ai-universe/repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } as const;

/**
 * POST /api/build/free-ai-universe/refresh
 *
 * Operator/authenticated catalogue sync. It upserts the curated, source-backed
 * records into the additive FREE AI UNIVERSE tables and records a scan run. It
 * performs no crawling and no invented discovery.
 */
export async function POST(request: NextRequest) {
  if (!checkRequestOrigin(request.headers, publicRequestOrigin(request)).ok) {
    return NextResponse.json({ message: 'Cross-site universe sync refused.' }, { status: 403, headers: NO_STORE });
  }
  const denied = await guardBuildApi(request, { scope: 'free-ai-universe-refresh' });
  if (denied) return denied;

  try {
    const { state, counts } = await syncCatalogue();
    const scan = await latestScanRun().catch(() => null);
    return NextResponse.json({ state, counts, scan }, { headers: NO_STORE });
  } catch (cause) {
    if (cause instanceof FreeUniverseStorageError) {
      return NextResponse.json({ state: cause.code, message: cause.message }, { status: cause.code === 'CONFIG_REQUIRED' ? 503 : 409, headers: NO_STORE });
    }
    return NextResponse.json({ state: 'BLOCKED', message: 'Catalogue sync failed.' }, { status: 503, headers: NO_STORE });
  }
}
