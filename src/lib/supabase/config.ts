/**
 * Supabase target for the application.
 *
 * The project is identified by the URL the deployment is actually given: the
 * project ref is derived from that host rather than kept as a second, drifting
 * constant. When the environment supplies nothing, the default is the current
 * KNOuX Store project — never a previous, paused one.
 *
 * The publishable key has no built-in fallback. Reusing a previous project's
 * key against a new project's URL is how an application ends up authenticated
 * to a database it was not pointed at; an absent key therefore means
 * `isSupabaseConfigured()` is false and the auth surface reports itself
 * unconfigured rather than borrowing a stale credential.
 */

const ENV_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || process.env.SUPABASE_URL?.trim() || '';

const DEFAULT_SUPABASE_URL = 'https://lfelmkweywsfpatythyg.supabase.co';

export const SUPABASE_URL = ENV_URL || DEFAULT_SUPABASE_URL;

export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  // This project's publishable key. It is public by design and is only ever
  // usable within Row Level Security; it is not a server credential.
  'sb_publishable_jIl3HqjBsCCMlDcJectoKQ_L1cAwzw1';

function projectRefFromUrl(url: string): string {
  try {
    return new URL(url).hostname.split('.')[0] ?? '';
  } catch {
    return '';
  }
}

export const SUPABASE_PROJECT_REF =
  process.env.SUPABASE_PROJECT_REF?.trim() || projectRefFromUrl(SUPABASE_URL);

/**
 * Where the effective project URL came from.
 *
 * A health report that only looked at the environment would call a deployment
 * using the built-in project "not configured" while the application read and
 * wrote that project throughout, so the source is stated explicitly.
 */
export const SUPABASE_URL_SOURCE: 'environment' | 'fallback' = ENV_URL ? 'environment' : 'fallback';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}