import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ProofGate } from '@/components/proof-lab/gate/ProofGate';
import { getAuthCapabilities } from '@/lib/auth/capabilities';
import { resolveRedirect, trustedOrigins } from '@/lib/auth/redirect';
import { pageMetadata } from '@/lib/metadata';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  ...pageMetadata(
    'Proof Lab Sign In',
    'Sign in to the KNOUX Proof Lab evaluation workspace with Google or GitHub.',
    '/proof-lab',
  ),
  robots: { index: false, follow: false },
};

/** The workspace gate always leads here unless a safe in-app target is named. */
const PROOF_LAB_ENTRY = '/build/proof-lab';

async function requestedDestination(candidate: string | undefined): Promise<string> {
  const requestHeaders = await headers();
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
  const proto =
    requestHeaders.get('x-forwarded-proto') ??
    (host?.startsWith('localhost') || host?.startsWith('127.0.0.1') ? 'http' : 'https');
  const origin = host ? `${proto}://${host}` : 'https://knoux.store';

  return resolveRedirect(candidate, {
    origins: trustedOrigins(origin, process.env.NEXT_PUBLIC_SITE_URL),
    fallback: PROOF_LAB_ENTRY,
  }).path;
}

/**
 * The Proof Lab gate.
 *
 * This route deliberately does not open the workspace or read the evaluation
 * engine. An anonymous visitor sees the gate and nothing else; the dashboard,
 * its run ledger and every engine call live behind `/build/proof-lab`.
 */
export default async function ProofLabGatePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = await requestedDestination(rawNext);

  const supabase = await createClient();
  const [{ data }, capabilities] = await Promise.all([
    supabase.auth.getUser(),
    getAuthCapabilities(),
  ]);

  if (data.user) redirect(next);

  return <ProofGate capabilities={capabilities} next={next} />;
}
