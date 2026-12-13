import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi, resolveBuildOwnerId } from '@/lib/build/api-guard';
import { checkRequestOrigin, publicRequestOrigin } from '@/lib/contact/intake-guard';
import { curateProviderById, offerById } from '@/lib/free-ai-universe/catalog';
import { effectiveClassification } from '@/lib/free-ai-universe/classify';
import { FreeUniverseStorageError, activateTrial, listTrialActivations } from '@/lib/free-ai-universe/repository';
import { clientAddress, rateLimit } from '@/lib/http/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } as const;

/**
 * GET /api/build/free-ai-universe/trials — the signed-in owner's activations.
 *
 * An anonymous visitor gets an explicit empty list rather than a 401, because
 * the interface renders this beside public catalogue content and a 401 would
 * be indistinguishable from a storage failure.
 */
export async function GET(request: NextRequest) {
  const limit = rateLimit(`free-ai-universe-trials-read:${clientAddress(request.headers)}`, { max: 60 });
  if (!limit.allowed) {
    return NextResponse.json({ message: 'Too many trial reads. Wait a moment and try again.' }, { status: 429, headers: { ...NO_STORE, 'retry-after': String(limit.retryAfterSeconds) } });
  }

  const ownerId = await resolveBuildOwnerId();
  if (!ownerId) return NextResponse.json({ activations: [], authenticated: false }, { headers: NO_STORE });

  try {
    const activations = await listTrialActivations(ownerId);
    return NextResponse.json({ activations, authenticated: true }, { headers: NO_STORE });
  } catch (cause) {
    if (cause instanceof FreeUniverseStorageError) {
      return NextResponse.json({ activations: [], authenticated: true, state: cause.code, message: cause.message }, { status: cause.code === 'CONFIG_REQUIRED' ? 503 : 409, headers: NO_STORE });
    }
    return NextResponse.json({ activations: [], authenticated: true, state: 'BLOCKED', message: 'Trial activations could not be read.' }, { status: 503, headers: NO_STORE });
  }
}

/**
 * POST /api/build/free-ai-universe/trials — start an evidenced trial.
 *
 * The body names an offer. The offer must exist in the curated catalogue and
 * must be a time-limited trial that starts on activation; anything else is
 * refused, because a countdown the terms do not support is an invented fact.
 */
export async function POST(request: NextRequest) {
  if (!checkRequestOrigin(request.headers, publicRequestOrigin(request)).ok) {
    return NextResponse.json({ message: 'Cross-site trial activation refused.' }, { status: 403, headers: NO_STORE });
  }

  const denied = await guardBuildApi(request, { scope: 'free-ai-universe-trials' });
  if (denied) return denied;

  let offerId: unknown;
  try {
    const body = (await request.json()) as { offerId?: unknown };
    offerId = body.offerId;
  } catch {
    return NextResponse.json({ message: 'A JSON body with a single offerId is required.' }, { status: 400, headers: NO_STORE });
  }
  if (typeof offerId !== 'string' || offerId.trim().length === 0) {
    return NextResponse.json({ message: 'A JSON body with a single offerId is required.' }, { status: 400, headers: NO_STORE });
  }

  const ownerId = await resolveBuildOwnerId();
  if (!ownerId) return NextResponse.json({ message: 'Sign in to record a trial activation.' }, { status: 401, headers: NO_STORE });

  const offer = offerById(offerId);
  if (!offer) return NextResponse.json({ message: `Unknown offer: ${offerId}` }, { status: 404, headers: NO_STORE });

  const provider = curateProviderById(offer.providerId);
  const classification = effectiveClassification(offer);
  if (!provider || classification !== offer.classification) {
    return NextResponse.json({ message: 'This offer has no evidenced terms and cannot start a trial.' }, { status: 409, headers: NO_STORE });
  }

  try {
    const activation = await activateTrial(ownerId, { ...offer, classification });
    return NextResponse.json({ activation, state: 'AVAILABLE' }, { headers: NO_STORE });
  } catch (cause) {
    if (cause instanceof FreeUniverseStorageError) {
      return NextResponse.json({ state: cause.code, message: cause.message }, { status: cause.code === 'CONFIG_REQUIRED' ? 503 : 409, headers: NO_STORE });
    }
    return NextResponse.json({ state: 'BLOCKED', message: 'Trial activation failed.' }, { status: 503, headers: NO_STORE });
  }
}
