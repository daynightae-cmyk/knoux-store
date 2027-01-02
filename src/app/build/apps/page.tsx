import { Suspense } from 'react';
import { pageMetadata } from '@/lib/metadata';
import { AppsPage } from '@/components/build/dev/AppsPage';

export const metadata = pageMetadata('Apps', 'The KNOuX software registry: seven products with real capabilities and constraints.', '/build/apps');
export default function Page() { return <Suspense fallback={null}><AppsPage /></Suspense>; }
