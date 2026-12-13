import type { Metadata } from 'next';
import { ProofLabDashboard } from '@/components/proof-lab/dashboard/ProofLabDashboard';
import { loadDashboardData } from '@/lib/proof-lab/dashboard';
import { pageMetadata } from '@/lib/metadata';
import { requireProofLabUser } from '@/lib/proof-lab/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...pageMetadata(
    'Proof Lab',
    'Independent AI capability evaluation: benchmark runs, evidence integrity, model comparison and capability passports.',
    '/build/proof-lab',
  ),
  robots: { index: false, follow: false },
};

export default async function ProofLabPage() {
  await requireProofLabUser('/build/proof-lab');
  const data = await loadDashboardData();
  return <ProofLabDashboard data={data} />;
}
