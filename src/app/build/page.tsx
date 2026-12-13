import { BuildEntry } from '@/components/build/dev/BuildEntry';
import { pageMetadata } from '@/lib/metadata';
import { softwareProducts } from '@/data/software';

export const metadata = pageMetadata('Welcome to KNOUX STORE', 'A cinematic engineering platform. Enter the KNOuX Build workspace or jump straight to providers, models, terminal and deployments.', '/build');

/**
 * The registry count is read on the server and handed down. The software
 * registry is the institution's catalogue, and the landing prints one number
 * from it -- it must not download all of it to do so.
 */
export default async function BuildPage({ searchParams }: { searchParams: Promise<{ intro?: string }> }) {
  const params = await searchParams;
  return <BuildEntry registryCount={softwareProducts.length} introduction={params.intro === '1'} />;
}
