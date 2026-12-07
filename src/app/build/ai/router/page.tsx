import { AiRouterPage } from '@/components/build/ai/AiRouterPage';
import { getRegisteredAdapters } from '@/lib/ai/registry';

export default function Page() {
  const initialProviders = getRegisteredAdapters().map((adapter) => ({
    providerId: adapter.id,
    displayName: adapter.displayName,
    transport: adapter.transport,
  }));
  return <AiRouterPage initialProviders={initialProviders} />;
}
