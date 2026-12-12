import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi } from '@/lib/build/api-guard';
import { agentAsset, agentBySlug, workflowsForAgent } from '@/lib/market-agents/catalog';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const denied = await guardBuildApi(request, { scope: 'agent-profile' });
  if (denied) return denied;

  const { slug } = await context.params;
  const agent = agentBySlug(slug);
  if (!agent) {
    return NextResponse.json({ error: 'AGENT_NOT_FOUND', slug }, { status: 404, headers: { 'cache-control': 'no-store' } });
  }

  return NextResponse.json(
    {
      contractVersion: '1.0.0',
      agent,
      artwork: agentAsset(slug),
      workflows: workflowsForAgent(agent).map((workflow) => ({ slug: workflow.slug, name: workflow.name, nodeCount: workflow.nodeCount })),
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}