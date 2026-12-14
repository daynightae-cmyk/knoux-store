import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ProofGate } from '@/components/proof-lab/gate/ProofGate';
import { getAuthCapabilities } from '@/lib/auth/capabilities';
import { resolveRedirect, trustedOrigins } from '@/lib/auth/redirect';
import { requestOriginForCallbacks } from '@/lib/auth/callback-origin';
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
  const origin = await requestOriginForCallbacks();

  return resolveRedirect(candidate, {
    origins: trustedOrigins(origin, process.env.NEXT_PUBLIC_SITE_URL),
    fallback: PROOF_LAB_ENTRY,
  }).path;
}

/**
 * The Proof Lab gate.
 *
 * The default entry opens the read-only workspace sections. The explicit
 * `sign-in=1` variant renders this provider gate without reading the engine;
 * private records and every engine call remain behind the verified session.
 */
export default async function ProofLabGatePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; 'sign-in'?: string | string[] }>;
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
  if (!params['sign-in']) redirect(PROOF_LAB_ENTRY);

  return <ProofGate capabilities={capabilities} next={next} />;
}
