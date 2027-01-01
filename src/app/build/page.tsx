import { BuildEntry } from '@/components/build/dev/BuildEntry';
import type { DashboardTemplate } from '@/components/build/dev/BuildDashboard';
import { pageMetadata } from '@/lib/metadata';
import { softwareProducts } from '@/data/software';
import { catalog, templateAsset } from '@/lib/market-agents/catalog';

export const metadata = pageMetadata('Welcome to KNOUX STORE', 'A cinematic engineering platform. Enter the KNOuX Build workspace or jump straight to providers, models, terminal and deployments.', '/build');

/**
 * The registry count is read on the server and handed down. The software
 * registry is the institution's catalogue, and the landing prints one number
 * from it -- it must not download all of it to do so.
 *
 * The featured templates are projected from the same first-party registry the
 * Market renders, so a tile on the dashboard and its detail page can never
 * disagree about a name, a version or its artwork. Only the four fields the
 * tile prints cross to the client.
 */
const featuredTemplates: DashboardTemplate[] = catalog.templates.slice(0, 4).map((template) => ({
  slug: template.slug,
  name: template.name,
  category: template.category,
  version: template.version,
  technologies: template.technologies.slice(0, 4),
  art: templateAsset(template.slug)?.path ?? null,
}));

export default async function BuildPage({ searchParams }: { searchParams: Promise<{ intro?: string }> }) {
  const params = await searchParams;
  return <BuildEntry registryCount={softwareProducts.length} templates={featuredTemplates} introduction={params.intro === '1'} />;
}