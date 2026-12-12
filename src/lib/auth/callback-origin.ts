/**
 * Resolve the canonical browser-facing origin for this deployment.
 *
 * Vercel exposes a deployment-specific hostname for previews and a stable
 * custom-domain origin for production. Prefer those trusted platform values
 * over request headers, which are client-controlled and unsafe as redirect
 * authorities. Local development falls back to the actual request URL.
 */
export function configuredAuthOrigin(): string | undefined {
  if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL) {
    try {
      return new URL(`https://${process.env.VERCEL_URL}`).origin;
    } catch {
      return undefined;
    }
  }

  if (process.env.VERCEL_ENV === 'production') {
    const configured = process.env.NEXT_PUBLIC_SITE_URL?.split(',')[0]?.trim() || 'https://knoux.store';
    try {
      const parsed = new URL(configured);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.origin : 'https://knoux.store';
    } catch {
      return 'https://knoux.store';
    }
  }

  const localSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.split(',')[0]?.trim();
  if (localSiteUrl) {
    try {
      const parsed = new URL(localSiteUrl);
      if (['localhost', '127.0.0.1', '::1'].includes(parsed.hostname.toLowerCase())) return parsed.origin;
    } catch {
      // Ignore malformed local development configuration.
    }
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
    try {
      const parsed = new URL(configuredOrigin);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.origin;
    } catch {
      // Fall through to the request's own origin if optional config is invalid.
    }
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
