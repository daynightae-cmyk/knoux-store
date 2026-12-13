import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi } from '@/lib/build/api-guard';
import { catalog, workflowBySlug, registryIntegrity } from '@/lib/market-agents/catalog';

export const dynamic = 'force-dynamic';

/**
 * Executable DAG workflows. The graph is returned exactly as registered; this
 * route starts nothing. Execution requires an orchestration runtime that is not
 * connected to this deployment, and the UI states that rather than pretending.
 */
export async function GET(request: NextRequest) {
  const denied = await guardBuildApi(request, { scope: 'workflow-catalog' });
  if (denied) return denied;

  const slug = request.nextUrl.searchParams.get('slug');
  if (slug) {
    const workflow = workflowBySlug(slug);
    if (!workflow) {
      return NextResponse.json({ error: 'WORKFLOW_NOT_FOUND', slug }, { status: 404, headers: { 'cache-control': 'no-store' } });
    }
    return NextResponse.json({ contractVersion: '1.0.0', workflow }, { headers: { 'cache-control': 'no-store' } });
  }

  return NextResponse.json(
    {
      contractVersion: catalog.schemaVersion,
      total: catalog.workflows.length,
      registry: registryIntegrity.workflows,
      items: catalog.workflows.map((workflow) => ({
        slug: workflow.slug,
        name: workflow.name,
        description: workflow.description,
        nodeCount: workflow.nodeCount,
        agents: workflow.agentSlugs,
      })),
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}