import { pageMetadata } from '@/lib/metadata';
import { AiUsagePage } from '@/components/build/ai/AiUsagePage';

export const metadata = pageMetadata('AI Usage', 'Real consumption records by provider, model and project.', '/build/ai/usage');
export default function Page() { return <AiUsagePage />; }
