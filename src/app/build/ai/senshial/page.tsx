import { pageMetadata } from '@/lib/metadata';
import { AiSenshialPage } from '@/components/build/ai/AiSenshialPage';

export const metadata = pageMetadata('Senshial', 'Guided ask, plan and execute sessions in KNOuX Build.', '/build/ai/senshial');
export default function Page() { return <AiSenshialPage />; }
