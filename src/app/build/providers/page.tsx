import { ProviderStage } from '@/components/build/providers/ProviderStage';
import { providerDefinitions } from '@/lib/ai/provider-os/definitions';
import { featuredProviderIds, providerCatalog } from '@/lib/ai/provider-catalog';

export default function Page() {
  return (
    <ProviderStage
      catalog={providerCatalog()}
      featuredIds={featuredProviderIds()}
      initialDefinitions={providerDefinitions()}
    />
  );
}
