import { publicRequestOrigin } from '../contact/intake-guard.ts';

/**
 * Resolve the externally visible origin for an OAuth callback.
 *
 * Next may see an internal request URL (for example http://localhost:3000)
 * behind the deployment proxy. The edge-forwarded host/protocol describe the
 * browser-facing origin and must be used for redirects back to the application.
 */
export function authCallbackOrigin(request: Request, configuredOrigin?: string): string {
  const requestOrigin = publicRequestOrigin(request);
  const hostname = new URL(requestOrigin).hostname.toLowerCase();
  const isLoopback = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';

  // A reverse proxy normally supplies x-forwarded-host. If it does not, a
  // production server may expose only its internal localhost Host header.
  // Never send a real user's OAuth round-trip to that private origin when a
  // canonical public origin is configured for this deployment.
  if (isLoopback && configuredOrigin) {
    for (const candidate of configuredOrigin.split(',')) {
      try {
        const parsed = new URL(candidate.trim());
        if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !['localhost', '127.0.0.1', '::1'].includes(parsed.hostname.toLowerCase())) {
          return parsed.origin;
        }
      } catch {
        // Ignore malformed optional canonical origins; retain the request origin.
      }
    }
  }

  return requestOrigin;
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
