import 'server-only';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type ProofLabUser = {
  id: string;
  email: string | null;
  name: string | null;
};

/**
 * The identity a Proof Lab page is rendered for.
 *
 * Supabase's `getUser()` verifies the access token with the auth server instead
 * of trusting the cookie's payload, which is the difference between a session
 * and a claim. The engine key and every other server secret stay out of this
 * object by construction.
 */
export async function getProofLabUser(): Promise<ProofLabUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const metadata = data.user.user_metadata ?? {};
  const name =
    typeof metadata.full_name === 'string' && metadata.full_name.trim()
      ? metadata.full_name.trim()
      : typeof metadata.name === 'string' && metadata.name.trim()
        ? metadata.name.trim()
        : null;

  return {
    id: data.user.id,
    email: data.user.email ?? null,
    name,
  };
}

export function proofLabGateHref(nextPath: string): string {
  return `/proof-lab?sign-in=1&next=${encodeURIComponent(nextPath)}`;
}

/**
 * Route guard. Every Proof Lab page calls this with its own exact path so a
 * deep link survives the sign-in round trip.
 */
export async function requireProofLabUser(nextPath: string): Promise<ProofLabUser> {
  const user = await getProofLabUser();
  if (!user) redirect(proofLabGateHref(nextPath));
  return user;
}
