import { Suspense } from 'react';
import { pageMetadata } from '@/lib/metadata';
import { DocsPage } from '@/components/build/dev/DocsPage';

export const metadata = pageMetadata('Docs', 'The KNOuX Build documentation atlas.', '/build/docs');
export default function Page() { return <Suspense fallback={null}><DocsPage /></Suspense>; }
