import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { resolveRedirect, trustedOrigins } from '@/lib/auth/redirect';
import { authCallbackOrigin, authCallbackUrl, configuredAuthOrigin } from '@/lib/auth/callback-origin';

/**
 * OAuth / PKCE callback.
 *
 * The destination is judged in URL terms before the code is exchanged, so an
 * off-origin target is never followed even if the exchange later succeeds.
 * The public origin comes from trusted Vercel deployment configuration (the
 * preview hostname or canonical production domain), never client-supplied
 * forwarded-host headers or an internal proxy URL.
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code') ?? '';
  const configuredOrigin = configuredAuthOrigin();
  const origin = authCallbackOrigin(request, configuredOrigin);
  const decision = resolveRedirect(request.nextUrl.searchParams.get('next'), {
    origins: trustedOrigins(origin, process.env.NEXT_PUBLIC_SITE_URL),
  });

  const supabase = await createClient();
  // Always send the callback through the PKCE exchange. An absent code is an
  // invalid exchange, not a reason to bypass the authentication operation.
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const errorPath = code.length === 0
      ? '/login?error=missing_auth_code'
      : '/login?error=oauth_callback_failed';
    return NextResponse.redirect(authCallbackUrl(request, errorPath, configuredOrigin));
  }

  return NextResponse.redirect(authCallbackUrl(request, decision.path, configuredOrigin));
}
