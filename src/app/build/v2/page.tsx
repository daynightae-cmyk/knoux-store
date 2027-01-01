import { BuildDashboardV2 } from '@/components/build/dev/BuildDashboardV2';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata(
  'Build Workspace V2',
  'Enhanced Build workspace with live previews, smart categorization, and instant search.',
  '/build/v2'
);

export default function BuildV2Page() {
  return <BuildDashboardV2 registryCount={47} templates={[]} />;
}
