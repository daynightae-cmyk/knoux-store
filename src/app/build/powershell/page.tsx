import { pageMetadata } from '@/lib/metadata';
import { PowerShellPage } from '@/components/build/dev/PowerShellPage';

export const metadata = pageMetadata('PowerShell', 'Recipe-driven PowerShell cards over the trusted local bridge.', '/build/powershell');
export default function Page() { return <PowerShellPage />; }
