/**
 * Resolve the canonical browser-facing origin for this deployment.
 *
 * Vercel exposes the branch URL and production URL as trusted platform
 * metadata. Prefer the branch alias for previews (stable across deployments),
 * then the per-deployment URL as a compatibility fallback. Production always
 * uses the public custom domain. Request headers are never redirect authority.
 */
import { headers } from 'next/headers';

function configuredHttpOrigin(value: string | undefined): string | undefined {
  const candidate = value?.split(',')[0]?.trim();
  if (!candidate) return undefined;

  try {
    const parsed = new URL(candidate.includes('://') ? candidate : `https://${candidate}`);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.origin : undefined;
  } catch {
    return undefined;
  }
}

function isLoopbackOrigin(origin: string): boolean {
  try {
    return ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(
      new URL(origin).hostname.toLowerCase(),
    );
  } catch {
    return false;
  }
}

function productionAuthOrigin(): string {
  const configuredSite = configuredHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  return (
    (configuredSite && !isLoopbackOrigin(configuredSite) ? configuredSite : undefined) ??
    configuredHttpOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    'https://knoux.store'
  );
}

export function configuredAuthOrigin(): string | undefined {
  if (process.env.VERCEL_ENV === 'preview') {
    return (
      configuredHttpOrigin(process.env.VERCEL_BRANCH_URL) ??
      configuredHttpOrigin(process.env.VERCEL_URL) ??
      productionAuthOrigin()
    );
  }

  // Production must never fall back to localhost, including non-Vercel hosts
  // and production runners that do not expose VERCEL_ENV.
  if (process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production') {
    return productionAuthOrigin();
  }

  const localSiteOrigin = configuredHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  if (localSiteOrigin && isLoopbackOrigin(localSiteOrigin)) return localSiteOrigin;

  return undefined;
}

/**
 * The request's own origin, read from the framework-provided host headers.
 *
 * Used only to surface the origin of the request that reached this deployment,
 * never as redirect authority. In practice this is the local development host:
 * `configuredAuthOrigin` already answers for preview and production, so the
 * header path runs only when no deployment origin is configured.
 */
export async function requestOriginFromHeaders(): Promise<string | undefined> {
  try {
    const requestHeaders = await headers();
    const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
    if (!host) return undefined;
    const proto =
      requestHeaders.get('x-forwarded-proto') ??
      (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
    return `${proto}://${host}`;
  } catch {
    return undefined;
  }
}

/**
 * Origin used to build Supabase callback URLs (email confirmation, OAuth
 * redirect, password reset).
 *
 * Order: trusted deployment configuration first; then, only when the request
 * arrived on a loopback host, the request's own origin (so a local preview on
 * any port - 3000, 3400, a Playwright fixture port - keeps working). Anything
 * else - meaning a production-like runner without deployment metadata - falls
 * back to the canonical domain, never to localhost.
 */
export async function requestOriginForCallbacks(): Promise<string> {
  const configured = configuredAuthOrigin();
  if (configured) return configured;

  const fromHeaders = await requestOriginFromHeaders();
  if (fromHeaders) {
    try {
      const hostname = new URL(fromHeaders).hostname.toLowerCase();
      if (['localhost', '127.0.0.1', '::1'].includes(hostname)) return fromHeaders;
    } catch {
      /* fall through to the canonical domain */
    }
  }

  return 'https://knoux.store';
}

/**
 * Resolve the OAuth origin from trusted deployment configuration. Outside
 * Vercel, local development uses the incoming request URL as its own origin;
 * forwarded host headers are deliberately never used to construct redirects.
 */
export function authCallbackOrigin(request: Request, configuredOrigin?: string): string {
  if (configuredOrigin) {
    const parsedOrigin = configuredHttpOrigin(configuredOrigin);
    if (parsedOrigin) return parsedOrigin;
  }

  return new URL(request.url).origin;
}

/**
 * Build a same-origin callback destination from a validated in-app path.
 * The redirect resolver supplies paths, never caller-controlled absolute URLs.
 */
export function authCallbackUrl(request: Request, path: string, configuredOrigin?: string): URL {
  const origin = authCallbackOrigin(request, configuredOrigin);
  const target = new URL(path, origin);
  if (target.origin !== origin) {
    throw new Error('OAuth callback target must remain on the public request origin.');
  }
  return target;
}
