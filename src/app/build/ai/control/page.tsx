import { pageMetadata } from '@/lib/metadata';
import { AiControlPage } from '@/components/build/ai/AiControlPage';

export const metadata = pageMetadata('AI Control', 'Tune routing posture: cost, speed and quality preferences for KNOuX Build.', '/build/ai/control');
export default function Page() { return <AiControlPage />; }
