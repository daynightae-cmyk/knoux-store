import { BuildDashboardV2, type BuildV2Template } from '@/components/build/dev/BuildDashboardV2';
import { pageMetadata } from '@/lib/metadata';
import { queryTemplates } from '@/lib/market-agents/catalog';

export const metadata = pageMetadata(
  'Build Workspace V2',
  'Enhanced Build workspace with live previews, smart categorization, and instant search.',
  '/build/v2'
);

/** Real registry records only: the dashboard renders what queryTemplates returns. */
export default function BuildV2Page() {
  const templates: BuildV2Template[] = queryTemplates({}).map((tpl) => ({
    slug: tpl.slug,
    name: tpl.name,
    category: typeof tpl.category === 'string' ? tpl.category : String(tpl.category),
    categorySlug: tpl.categorySlug,
    version: tpl.version,
    author: tpl.author,
    license: tpl.license,
    technologies: tpl.technologies ?? [],
  }));
  return <BuildDashboardV2 registryCount={templates.length} templates={templates} />;
}
