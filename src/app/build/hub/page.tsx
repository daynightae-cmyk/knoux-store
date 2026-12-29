import { BuildHub, type HubIntegrity, type HubTemplate } from '@/components/build/sections/BuildHub';
import { softwareProducts } from '@/data/software';
import { catalog, registryIntegrity, templateAsset } from '@/lib/market-agents/catalog';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata(
  'غرفة القيادة',
  'غرفة قيادة KNOuX Build OS: حالة المشروع والتشغيل والمزوّدين وسلامة سجل السوق وقوالب المكتبة — كل رقم من مصدره الحقيقي.',
  '/build/hub',
);

/**
 * Server read of the two real registries the command room prints.
 * Only display fields cross to the client; the full registries stay on disk.
 */
const templates: HubTemplate[] = catalog.templates.map((template) => {
  const art = templateAsset(template.slug);
  return {
    slug: template.slug,
    name: template.name,
    category: template.category,
    version: template.version,
    image: art?.path ?? '',
    imageAlt: art?.alt ?? template.name,
  };
});

const integrity: HubIntegrity = {
  templates: { parsed: registryIntegrity.templates.parsed, total: registryIntegrity.templates.total },
  agents: { parsed: registryIntegrity.agents.parsed, total: registryIntegrity.agents.total },
  workflows: { parsed: registryIntegrity.workflows.parsed, total: registryIntegrity.workflows.total },
};

export default function BuildHubPage() {
  return (
    <BuildHub
      templates={templates}
      integrity={integrity}
      productCount={softwareProducts.length}
      productNames={softwareProducts.map((product) => product.name)}
      agentNames={catalog.agents.map((agent) => agent.displayName)}
    />
  );
}
