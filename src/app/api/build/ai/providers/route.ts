import { providerRequest } from '@/lib/ai/provider-os/request-runtime';
import { providerEnvironment } from '@/lib/ai/provider-os/runtime-context';
import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi } from '@/lib/build/api-guard';
import { allProviderHealth, getAdapter, resolveRuntime } from '@/lib/ai/registry';

export const dynamic = 'force-dynamic';

/** GET /api/build/ai/providers — provider health snapshot. Client-safe. */
async function handleGET(request: NextRequest) {
  const denied = await guardBuildApi(request, { scope: 'ai-providers' });
  if (denied) return denied;

  const env = providerEnvironment();
  // The runtime cache is process-local: on a freshly started server no
  // adapter has been measured yet, so reading health first would report
  // every provider as unconfigured regardless of its credentials. Resolve
  // (measure) before reading, exactly as the router route does; the answer
  // is then held for the life of the process.
  await resolveRuntime(env);

  const health = allProviderHealth(env);
  return NextResponse.json({ providers: health.map((provider) => ({ ...provider, environment: (getAdapter(provider.providerId)?.requiredEnv ?? []).map((name) => ({ name, present: !!env[name]?.trim() })) })) }, { headers: { 'cache-control': 'no-store' } });
}

export async function GET(request: NextRequest) { return providerRequest(request, 'ai-providers', handleGET); }
