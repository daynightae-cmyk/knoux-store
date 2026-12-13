import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi, resolveBuildOwnerId } from '@/lib/build/api-guard';
import { checkRequestOrigin, publicRequestOrigin } from '@/lib/contact/intake-guard';
import { FreeUniverseStorageError, listNotifications, markNotificationsRead } from '@/lib/free-ai-universe/repository';
import { clientAddress, rateLimit } from '@/lib/http/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } as const;

/** GET /api/build/free-ai-universe/notifications — the owner's recorded events. */
export async function GET(request: NextRequest) {
  const limit = rateLimit(`free-ai-universe-notifications-read:${clientAddress(request.headers)}`, { max: 60 });
  if (!limit.allowed) {
    return NextResponse.json({ message: 'Too many notification reads. Wait a moment and try again.' }, { status: 429, headers: { ...NO_STORE, 'retry-after': String(limit.retryAfterSeconds) } });
  }

  const ownerId = await resolveBuildOwnerId();
  if (!ownerId) return NextResponse.json({ notifications: [], authenticated: false }, { headers: NO_STORE });

  try {
    const notifications = await listNotifications(ownerId);
    return NextResponse.json({ notifications, unread: notifications.filter((row) => row.readAt === null).length, authenticated: true }, { headers: NO_STORE });
  } catch (cause) {
    if (cause instanceof FreeUniverseStorageError) {
      return NextResponse.json({ notifications: [], authenticated: true, state: cause.code, message: cause.message }, { status: cause.code === 'CONFIG_REQUIRED' ? 503 : 409, headers: NO_STORE });
    }
    return NextResponse.json({ notifications: [], authenticated: true, state: 'BLOCKED', message: 'Notifications could not be read.' }, { status: 503, headers: NO_STORE });
  }
}

/**
 * POST /api/build/free-ai-universe/notifications — mark the owner's
 * notifications read.
 *
 * Only the read flag moves. No notification is created here: a notification is
 * recorded as the consequence of a real event (see the catalogue sync), not by
 * asking for one.
 */
export async function POST(request: NextRequest) {
  if (!checkRequestOrigin(request.headers, publicRequestOrigin(request)).ok) {
    return NextResponse.json({ message: 'Cross-site notification update refused.' }, { status: 403, headers: NO_STORE });
  }

  const denied = await guardBuildApi(request, { scope: 'free-ai-universe-notifications' });
  if (denied) return denied;

  const ownerId = await resolveBuildOwnerId();
  if (!ownerId) return NextResponse.json({ message: 'Sign in to update notifications.' }, { status: 401, headers: NO_STORE });

  try {
    const marked = await markNotificationsRead(ownerId);
    return NextResponse.json({ marked, state: 'AVAILABLE' }, { headers: NO_STORE });
  } catch (cause) {
    if (cause instanceof FreeUniverseStorageError) {
      return NextResponse.json({ state: cause.code, message: cause.message }, { status: cause.code === 'CONFIG_REQUIRED' ? 503 : 409, headers: NO_STORE });
    }
    return NextResponse.json({ state: 'BLOCKED', message: 'Notifications could not be updated.' }, { status: 503, headers: NO_STORE });
  }
}
