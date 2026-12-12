import { NextResponse, type NextRequest } from 'next/server';
import { providerEnvironment } from '@/lib/ai/provider-os/runtime-context';
import { getAdapter } from '@/lib/ai/registry';
import { providerDetail } from '@/lib/free-ai-universe/service';
import { clientAddress, rateLimit } from '@/lib/http/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } as const;

/** GET /api/build/free-ai-universe/providers/[providerId] — provider detail workspace. */
export async function GET(request: NextRequest, context: { params: Promise<{ providerId: string }> }) {
  const limit = rateLimit(`free-ai-universe-detail:${clientAddress(request.headers)}`, { max: 60 });
  if (!limit.allowed) {
    return NextResponse.json({ message: 'Too many provider reads. Wait a moment and try again.' }, { status: 429, headers: { ...NO_STORE, 'retry-after': String(limit.retryAfterSeconds) } });
  }

  const { providerId } = await context.params;
  const provider = providerDetail(providerId);
  if (!provider) return NextResponse.json({ message: `Unknown provider: ${providerId}` }, { status: 404, headers: NO_STORE });

  // Canonical adapter state is read from the existing registry; the universe
  // catalogue never invents an integration that the registry does not have.
  const adapter = getAdapter(providerId);
  const adapterState = adapter
    ? { registered: true, transport: adapter.transport, configured: adapter.isConfigured(providerEnvironment()), requiredEnv: adapter.requiredEnv }
    : { registered: false, transport: null, configured: false, requiredEnv: [] as string[] };

  return NextResponse.json({ provider, adapter: adapterState, generatedAt: new Date().toISOString() }, { headers: NO_STORE });
}
