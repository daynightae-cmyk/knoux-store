import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi } from '@/lib/build/api-guard';
import { agentRoles, catalog, queryAgents, registryIntegrity } from '@/lib/market-agents/catalog';

export const dynamic = 'force-dynamic';

/**
 * Agent directory. Every record comes from the real registry; availability is
 * reported as the registry states it and is never upgraded to "runnable"
 * without a provider that actually resolves.
 */
export async function GET(request: NextRequest) {
  const denied = await guardBuildApi(request, { scope: 'agent-catalog' });
  if (denied) return denied;

  const params = request.nextUrl.searchParams;
  const items = queryAgents({ q: params.get('q') ?? undefined, role: params.get('role') ?? undefined });

  return NextResponse.json(
    {
      contractVersion: catalog.schemaVersion,
      total: items.length,
      registry: registryIntegrity.agents,
      roles: agentRoles(),
      items: items.map((agent) => ({
        id: agent.id,
        slug: agent.slug,
        displayName: agent.displayName,
        role: agent.role,
        status: agent.status,
        summary: agent.summary,
        capabilities: agent.capabilities,
        permissionLevel: agent.permissionLevel,
        providerRequired: agent.providerRequirements?.required ?? false,
        version: agent.version,
      })),
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}