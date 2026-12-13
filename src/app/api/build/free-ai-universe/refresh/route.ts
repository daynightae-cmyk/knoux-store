import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi, resolveBuildOwnerId } from '@/lib/build/api-guard';
import { checkRequestOrigin, publicRequestOrigin } from '@/lib/contact/intake-guard';
import { FreeUniverseStorageError, latestScanRun, recordNotification, syncCatalogue } from '@/lib/free-ai-universe/repository';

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

    /*
     * A completed sync is a real event, so it is the one place a notification is
     * created. The subject carries the counts: a repeat sync that finds the same
     * catalogue is deduplicated, while a sync that changed the number of
     * providers or offers is a new fact and deserves its own row.
     */
    const ownerId = await resolveBuildOwnerId();
    if (ownerId) {
      await recordNotification(ownerId, {
        event: 'CATALOGUE_SYNCED',
        subject: `Catalogue synced: ${counts.providers} providers, ${counts.offers} offers`,
        body: `${counts.evidence} evidence records were upserted from the curated catalogue. ${scan?.status === 'SUCCEEDED' ? 'The scan run completed.' : 'The scan run status is unknown.'}`,
        sourceEventAt: (scan?.finished_at as string | undefined) ?? new Date().toISOString(),
      }).catch(() => ({ created: false }));
    }

    return NextResponse.json({ state, counts, scan }, { headers: NO_STORE });
  } catch (cause) {
    if (cause instanceof FreeUniverseStorageError) {
      return NextResponse.json({ state: cause.code, message: cause.message }, { status: cause.code === 'CONFIG_REQUIRED' ? 503 : 409, headers: NO_STORE });
    }
    return NextResponse.json({ state: 'BLOCKED', message: 'Catalogue sync failed.' }, { status: 503, headers: NO_STORE });
  }
}
