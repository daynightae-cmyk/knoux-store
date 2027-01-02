import { pageMetadata } from '@/lib/metadata';
import { BuildPipelinePage } from '@/components/build/dev/BuildPipelinePage';

export const metadata = pageMetadata('Pipeline', 'The launch rail: lint, typecheck, build and test with real exit codes.', '/build/pipeline');
export default function Page() { return <BuildPipelinePage />; }
