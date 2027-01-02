import { pageMetadata } from '@/lib/metadata';
import { ProviderStage } from '@/components/build/providers/ProviderStage';
import { providerDefinitions } from '@/lib/ai/provider-os/definitions';
import { featuredProviderIds, providerCatalog } from '@/lib/ai/provider-catalog';

export const metadata = pageMetadata('Providers', 'The provider observatory: connect, probe and sync real AI providers.', '/build/providers');

export default function Page() {
  return (
    <ProviderStage
      catalog={providerCatalog()}
      featuredIds={featuredProviderIds()}
      initialDefinitions={providerDefinitions()}
    />
  );
}
