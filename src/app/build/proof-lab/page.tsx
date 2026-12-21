import type { Metadata } from 'next';
import { ProofLabDashboard } from '@/components/proof-lab/dashboard/ProofLabDashboard';
import { loadDashboardData } from '@/lib/proof-lab/dashboard';
import { pageMetadata } from '@/lib/metadata';
import type { DashboardData } from '@/lib/proof-lab/model';
import { getProofLabUser } from '@/lib/proof-lab/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...pageMetadata(
    'Proof Lab',
    'Independent AI capability evaluation: benchmark runs, evidence integrity, model comparison and capability passports.',
    '/build/proof-lab',
  ),
  robots: { index: false, follow: false },
};

const ANONYMOUS_DASHBOARD: DashboardData = {
  available: false,
  error: null,
  engineVersion: null,
  stats: null,
  stages: [],
  latestRun: null,
  latestTask: null,
  latestModelName: null,
  latestVerify: null,
  latestPassport: null,
  evidence: null,
  modelRows: [],
  recent: [],
  passports: [],
  chainHeadSeq: null,
};

export default async function ProofLabPage() {
  const user = await getProofLabUser();
  if (!user) return <ProofLabDashboard data={ANONYMOUS_DASHBOARD} authenticationRequired />;

  const data = await loadDashboardData();
  return <ProofLabDashboard data={data} />;
}
