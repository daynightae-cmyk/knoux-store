import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi } from '@/lib/build/api-guard';
import { relatedTemplates, templateBySlug, templateAsset } from '@/lib/market-agents/catalog';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const denied = await guardBuildApi(request, { scope: 'market-template' });
  if (denied) return denied;

  const { slug } = await context.params;
  const template = templateBySlug(slug);
  if (!template) {
    return NextResponse.json({ error: 'TEMPLATE_NOT_FOUND', slug }, { status: 404, headers: { 'cache-control': 'no-store' } });
  }

  return NextResponse.json(
    {
      contractVersion: '1.0.0',
      template,
      artwork: templateAsset(slug),
      related: relatedTemplates(template).map((entry) => ({ slug: entry.slug, name: entry.name, category: entry.category })),
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}