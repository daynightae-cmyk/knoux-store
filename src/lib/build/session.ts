import { isBuildOperator } from './operator';

/**
 * Who is reading this Build page, as far as the server can prove.
 *
 * Read once per request by the Build layout and handed to the client tree. The
 * browser can then skip requests the workspace guard is certain to refuse
 * (provider-os, bridge status, verification) instead of leaking 401/403
 * answers into the console. It carries no identity, no email and no token, and
 * it changes the behaviour of no API route: every guard stays exactly where it
 * was.
 */
export type BuildSessionState = { authenticated: boolean; operator: boolean };

const ANONYMOUS: BuildSessionState = { authenticated: false, operator: false };

export async function readBuildSession(): Promise<BuildSessionState> {
  try {
    const { createClient } = await import('../supabase/server');
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    const ownerId = error || !data?.user ? null : data.user.id;
    if (!ownerId) return ANONYMOUS;
    return { authenticated: true, operator: isBuildOperator(ownerId) };
  } catch {
    // An unreachable identity provider is not an authenticated visitor.
    return ANONYMOUS;
  }
}
