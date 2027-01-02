import { pageMetadata } from '@/lib/metadata';
import { DeploymentsPage } from '@/components/build/dev/DeploymentsPage';

export const metadata = pageMetadata('Deployments', 'Release orbits, receipts and promotion conditions for generated projects.', '/build/deployments');
export default function Page() { return <DeploymentsPage />; }
