import { pageMetadata } from '@/lib/metadata';
import { EngineeringConsole } from '@/components/build/dev/EngineeringConsole';

export const metadata = pageMetadata('Engineering', 'The engine room: files, agents, verification and project operations.', '/build/engineering');
export default async function EngineeringPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area } = await searchParams;
  return <EngineeringConsole area={area ?? 'console'} />;
}
