import { HeroBuildV2 } from '@/components/build/dev/HeroBuildV2';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata(
  'Welcome to KNOUX STORE',
  'The fastest cinematic engineering platform. Enter the KNOuX Build workspace or jump straight to providers, models, terminal and deployments.',
  '/build'
);

export default function BuildPage() {
  return <HeroBuildV2 />;
}