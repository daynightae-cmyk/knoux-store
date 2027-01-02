import { pageMetadata } from '@/lib/metadata';
import { AiRouterPage } from '@/components/build/ai/AiRouterPage';
import { getRegisteredAdapters } from '@/lib/ai/registry';

export const metadata = pageMetadata('AI Router', 'How KNOuX Build routes a request to a provider and model, with the real decision.', '/build/ai/router');

export default function Page() {
  const initialProviders = getRegisteredAdapters().map((adapter) => ({
    providerId: adapter.id,
    displayName: adapter.displayName,
    transport: adapter.transport,
  }));
  return <AiRouterPage initialProviders={initialProviders} />;
}
