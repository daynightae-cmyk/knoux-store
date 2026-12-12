import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { resolveRedirect, trustedOrigins } from '@/lib/auth/redirect';
import { authCallbackOrigin, authCallbackUrl } from '@/lib/auth/callback-origin';

/**
 * OAuth / PKCE callback.
 *
 * The destination is judged in URL terms before the code is exchanged, so an
 * off-origin target is never followed even if the exchange later succeeds.
 * The public origin comes from the platform-forwarded request headers rather
 * than request.url, which may be an internal localhost URL behind the proxy.
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === 'production' ? 'https://knoux.store' : undefined);
  const origin = authCallbackOrigin(request, configuredOrigin);
  const decision = resolveRedirect(request.nextUrl.searchParams.get('next'), {
    origins: trustedOrigins(origin, process.env.NEXT_PUBLIC_SITE_URL),
  });

  if (!code) {
    return NextResponse.redirect(authCallbackUrl(request, '/login?error=missing_auth_code', configuredOrigin));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(authCallbackUrl(request, '/login?error=oauth_callback_failed', configuredOrigin));
  }

  return NextResponse.redirect(authCallbackUrl(request, decision.path, configuredOrigin));
}
