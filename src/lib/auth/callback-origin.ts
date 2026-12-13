/**
 * Resolve the canonical browser-facing origin for this deployment.
 *
 * Vercel exposes the branch URL and production URL as trusted platform
 * metadata. Prefer the branch alias for previews (stable across deployments),
 * then the per-deployment URL as a compatibility fallback. Production always
 * uses the public custom domain. Request headers are never redirect authority.
 */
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

function productionAuthOrigin(): string {
  return (
    configuredHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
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
  if (localSiteOrigin) {
    const hostname = new URL(localSiteOrigin).hostname.toLowerCase();
    if (['localhost', '127.0.0.1', '::1'].includes(hostname)) return localSiteOrigin;
  }

  return undefined;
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
