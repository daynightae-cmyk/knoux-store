import { NextResponse, type NextRequest } from 'next/server';
import { guardBuildApi } from '@/lib/build/api-guard';
import { catalog, queryTemplates, registryIntegrity } from '@/lib/market-agents/catalog';

export const dynamic = 'force-dynamic';

/**
 * Template catalogue. Read-only, contract v1.0.0.
 *
 * The response is the registry as it exists: no prices, ratings, download
 * counts or preview captures are invented. `integrity` reports how many records
 * passed schema validation so a caller can see a partial registry instead of
 * silently trusting a short list.
 */
export async function GET(request: NextRequest) {
  const denied = await guardBuildApi(request, { scope: 'market-catalog' });
  if (denied) return denied;

  const params = request.nextUrl.searchParams;
  const items = queryTemplates({
    q: params.get('q') ?? undefined,
    category: params.get('category') ?? undefined,
    sort: params.get('sort') ?? undefined,
  });

  return NextResponse.json(
    {
      contractVersion: catalog.schemaVersion,
      total: items.length,
      registry: registryIntegrity.templates,
      categories: catalog.categories,
      items: items.map((template) => ({
        id: template.id,
        slug: template.slug,
        name: template.name,
        category: template.category,
        categorySlug: template.categorySlug,
        version: template.version,
        ownerType: template.ownerType,
        license: template.license,
        technologies: template.technologies,
        frameworks: template.frameworks,
        registryStatus: template.registryStatus,
      })),
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}