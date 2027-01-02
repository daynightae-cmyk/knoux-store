import { pageMetadata } from '@/lib/metadata';
import { FreeAiUniverse } from '@/components/build/free-ai-universe/FreeAiUniverse';

export const metadata = pageMetadata('Free AI Universe', 'The free-tier provider catalogue with verified limits and sources.', '/build/free-ai-universe');

export const dynamic = 'force-dynamic';

export default function Page() {
  return <FreeAiUniverse />;
}
