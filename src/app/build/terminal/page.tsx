import { pageMetadata } from '@/lib/metadata';
import { TerminalPage } from '@/components/build/dev/TerminalPage';

export const metadata = pageMetadata('Terminal', 'The KNOuX command cockpit over the trusted local bridge.', '/build/terminal');
export default function Page() { return <TerminalPage />; }
