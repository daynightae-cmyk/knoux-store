import { pageMetadata } from '@/lib/metadata';
import { ServicesPage } from '@/components/build/dev/ServicesPage';

export const metadata = pageMetadata('Services', 'The KNOuX service constellation: six services across five categories.', '/build/services');
export default function Page() { return <ServicesPage />; }
