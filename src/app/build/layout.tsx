import type { ReactNode } from 'react';
import { BuildStateProvider } from '@/components/build/workspace/KnouxBuildWorkspace';
import { DevWorkspaceShell } from '@/components/build/dev/DevWorkspaceShell';
import { softwareProducts } from '@/data/software';
import '@/components/build/workspace/build-os.css';
import '@/components/build/dev/dev-workspace.css';
import '@/components/build/dev/dev-cinematic.css';
import '@/components/build/dev/dev-connected.css';
import '@/components/build/dev/engineering-os.css';
import '@/components/build/dev/visual-v3.css';
import '@/components/build/dev/landing-v3.css';

export const dynamic = 'force-dynamic';

/**
 * The software registry is read here, on the server, and only the facts the
 * shell displays are handed down. The registry itself is the institution's
 * catalogue: a navigation rail that lists four products must not make every
 * Build route download all of it.
 */
const shellProjects = softwareProducts.slice(0, 4).map((product) => ({ id: product.id, slug: product.slug, name: product.name }));
const registryCount = softwareProducts.length;

export default function BuildLayout({ children }: { children: ReactNode }) {
  return <BuildStateProvider><DevWorkspaceShell projects={shellProjects} registryCount={registryCount}>{children}</DevWorkspaceShell></BuildStateProvider>;
}
