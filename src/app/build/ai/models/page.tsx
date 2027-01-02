import { pageMetadata } from '@/lib/metadata';
import { AiModelsPage } from '@/components/build/ai/AiModelsPage';

export const metadata = pageMetadata('AI Models', 'The real model catalogue behind KNOuX Build routing.', '/build/ai/models');
export default function Page() { return <AiModelsPage />; }
