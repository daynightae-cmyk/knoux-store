import { NextResponse, type NextRequest } from 'next/server';
import { providerEnvironment } from '@/lib/ai/provider-os/runtime-context';
import { allProviderHealth, getRegisteredAdapters } from '@/lib/ai/registry';
import { buildUniverse, type ProviderConnectionInput, type ProviderHealthInput } from '@/lib/free-ai-universe/service';
import { FREE_OFFER_CLASSES, type FreeOfferClass } from '@/lib/free-ai-universe/types';
import { resolveBuildOwnerId } from '@/lib/build/api-guard';
import { clientAddress, rateLimit } from '@/lib/http/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } as const;

function healthInputs(): ProviderHealthInput[] {
  try {
    return allProviderHealth(providerEnvironment()).map((health) => ({
      providerId: health.providerId,
      displayName: health.displayName,
      configured: health.configured,
      auth: health.auth,
      discovery: health.discovery,
      modelCount: health.modelCount,
      lastTestedAt: health.lastTestedAt,
    }));
  } catch {
    return [];
  }
}

/**
 * User connection state is only read for a verified owner, and only through the
 * existing Provider OS snapshot. This never returns a credential value.
 */
async function connectionInputs(ownerId: string): Promise<ProviderConnectionInput[]> {
  try {
    const { createAdminClient } = await import('@/lib/supabase/admin');
    const { ProviderRepository } = await import('@/lib/ai/provider-os/repository');
    const { ProviderService } = await import('@/lib/ai/provider-os/service');
    const repository = new ProviderRepository(createAdminClient(), ownerId, ownerId);
    const service = new ProviderService(repository, false);
    const snapshot = await service.snapshot();
    return snapshot.profiles.map((profile) => ({ providerId: profile.providerId, active: profile.active, connection: profile.connection.health }));
  } catch {
    return [];
  }
}

/** GET /api/build/free-ai-universe — the public, source-backed free-offer catalogue. */
export async function GET(request: NextRequest) {
  const limit = rateLimit(`free-ai-universe:${clientAddress(request.headers)}`, { max: 60 });
  if (!limit.allowed) {
    return NextResponse.json(
      { message: 'Too many universe reads. Wait a moment and try again.' },
      { status: 429, headers: { ...NO_STORE, 'retry-after': String(limit.retryAfterSeconds) } },
    );
  }

  const ownerId = await resolveBuildOwnerId();
  const connections = ownerId ? await connectionInputs(ownerId) : [];

  const snapshot = buildUniverse({
    health: healthInputs(),
    connections,
    // Registration is read from the canonical registry at request time — the
    // catalogue's static flag is not evidence that an adapter exists.
    adapterIds: getRegisteredAdapters().map((adapter) => adapter.id),
  });
  const requested = request.nextUrl.searchParams.get('class');
  const offerClass: FreeOfferClass | null = requested && (FREE_OFFER_CLASSES as readonly string[]).includes(requested) ? (requested as FreeOfferClass) : null;
  const providers = offerClass ? snapshot.providers.filter((provider) => provider.offers.some((offer) => offer.classification === offerClass)) : snapshot.providers;

  return NextResponse.json(
    { ...snapshot, providers, authenticated: Boolean(ownerId) },
    { headers: NO_STORE },
  );
}
