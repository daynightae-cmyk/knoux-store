import { pageMetadata } from '@/lib/metadata';
import { SettingsPage } from '@/components/build/dev/SettingsPage';

export const metadata = pageMetadata('Settings', 'Workspace preferences, bridge pairing and the current project record.', '/build/settings');
export default function Page() { return <SettingsPage />; }
