import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ProofGate } from '@/components/proof-lab/gate/ProofGate';
import { getAuthCapabilities } from '@/lib/auth/capabilities';
import { resolveRedirect, trustedOrigins } from '@/lib/auth/redirect';
import { authCallbackOrigin } from '@/lib/auth/callback-origin';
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
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === 'production' ? 'https://knoux.store' : undefined);
  const fallback = configuredOrigin?.split(',')[0]?.trim() || 'http://localhost:3000';
  const request = new Request(fallback, { headers: requestHeaders });
  const origin = authCallbackOrigin(request, configuredOrigin);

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
