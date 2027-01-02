import { pageMetadata } from '@/lib/metadata';
import { AiArenaPage } from '@/components/build/ai/AiArenaPage';

export const metadata = pageMetadata('AI Arena', 'Race two to four models on the same prompt and compare their answers.', '/build/ai/arena');
export default function Page() { return <AiArenaPage />; }
