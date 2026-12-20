import { buildSecurityHeaders } from './src/lib/security/headers.ts';

const isDevelopment = process.env.NODE_ENV !== 'production';

/**
 * The repository root.
 *
 * This directory is the Git repository root, and it is also the root Next.js
 * already infers on its own: `findRootDirAndLockFiles` walks up for a lockfile
 * and stops at the Git boundary, so it selects this directory and no other.
 *
 * It is stated explicitly for one reason. A stray `package-lock.json` in the
 * parent directory sits above that Git boundary, so Next.js rejects it and
 * prints a warning on every single build and every `next start`:
 *
 *   Next.js ignored package-lock.json in <parent> because it is outside the
 *   current Git repository. To use this directory, set `outputFileTracingRoot`
 *   in your Next.js config.
 *
 * Setting the option to the value Next.js would have chosen anyway silences
 * the warning without changing what it does: `next/dist/server/config.js` uses
 * this value as the tracing root and skips the boundary warning entirely.
 *
 * `KNOUX_WORKSPACE_ROOT` is a local-verification escape hatch for worktrees
 * that borrow a parent checkout's `node_modules` through a junction. It is
 * unset in CI and in production, where the inferred root is already correct.
 */
const repoRoot = process.env.KNOUX_WORKSPACE_ROOT || import.meta.dirname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: repoRoot,
  // Advertising the framework is free reconnaissance. The header is a
  // compatibility signal for nobody on a site with no framework-specific
  // consumer.
  poweredByHeader: false,
  // Lets a local verification build run beside another checkout or a running
  // dev server without the two fighting over the same build directory.
  distDir: process.env.NEXT_DIST_DIR || '.next',

  // WP-R9 (F-T07-002): no source maps in a production build. Browser maps are
  // already off by default; the 1,096 `.map` files the audit found were the
  // server/prerender maps, so the server and prerender phases are switched off
  // explicitly as well.
  // VISUAL_R3 audit: the dev indicator is a fixed overlay pinned by the
  // framework, which would sit above the measured content during iteration.
  devIndicators: false,
  productionBrowserSourceMaps: false,
  enablePrerenderSourceMaps: false,
  experimental: {
    serverSourceMaps: false,
    turbopackSourceMaps: false,
  },

  // WP-R12 (F-T14-002): provenance for /api/version. Vercel's git deployments
  // provide VERCEL_GIT_COMMIT_SHA/REF at runtime; scripts/build.mjs fills the
  // KNOUX_BUILD_* / BUILD_TIMESTAMP fallbacks for local and CLI builds and
  // this `env` block inlines them into the server bundle at build time.
  env: {
    KNOUX_BUILD_COMMIT: process.env.VERCEL_GIT_COMMIT_SHA || process.env.KNOUX_BUILD_COMMIT || '',
    KNOUX_BUILD_BRANCH: process.env.VERCEL_GIT_COMMIT_REF || process.env.KNOUX_BUILD_BRANCH || '',
    BUILD_TIMESTAMP: process.env.BUILD_TIMESTAMP || '',
    // Living Sentinel E2E only. Turbopack leaves an undefined NEXT_PUBLIC_*
    // as a runtime lookup, which would keep the test hook inside a normal
    // production bundle; this constant is inlined as a literal instead. It is
    // '1' only in a build explicitly made with NEXT_PUBLIC_KX_TEST_HOOKS=1
    // (the Playwright dist); every production build gets '0' and the hook
    // branch — including the `__kxMascot` identifier — is eliminated.
    KX_MASCOT_TEST_HOOKS: process.env.NEXT_PUBLIC_KX_TEST_HOOKS === '1' ? '1' : '0',
  },

  /**
   * Worktrees created under a shared parent often reuse one installed
   * `node_modules` through a junction. Turbopack refuses to resolve a package
   * outside the directory it inferred as the workspace, and in that layout the
   * package lives one level above the worktree. When the caller widens the
   * workspace root explicitly, Turbopack must use the same directory the
   * tracing root already uses; two different roots is a configuration error.
   * The value is opt-in, so a normal checkout and CI keep the inferred root.
   */
  ...(process.env.KNOUX_WORKSPACE_ROOT ? { turbopack: { root: repoRoot } } : {}),

  // Base44 preview origin — Next.js gates dev assets/HMR by origin; without
  // this the preview's requests for dev modules are blocked.
  //
  // The loopback origins belong here for the same reason. The dev server
  // announces itself as `localhost`, but the QA harness, the health checks and
  // the owner's own browser address it as `127.0.0.1`. Next.js then rejects the
  // dev module requests as cross-origin, the client bundle never hydrates and
  // every route behaves like static HTML: hash navigation, dialogs, menus and
  // the workspace entry silently do nothing. Allowing the loopback origin
  // restores the development runtime; production never reads this.
  allowedDevOrigins: [
    ...(process.env.BASE44_PUBLIC_HOST_SUFFIX ? ['3000-' + process.env.BASE44_PUBLIC_HOST_SUFFIX] : []),
    '127.0.0.1',
    'localhost',
  ],

  /**
   * Applied to every response, including the routes the workspace guard
   * refuses. A 401 that carries no policy is still a 401 a browser will render.
   */
  async headers() {
    const security = buildSecurityHeaders({
      isDevelopment,
      canonicalOrigin: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://knoux.store',
    });

    return [
      { source: '/:path*', headers: security },
      { source: '/build/:path*', headers: buildSecurityHeaders({ isDevelopment, canonicalOrigin: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://knoux.store', bridgeOrigin: process.env.KNOUX_BRIDGE_URL }) },
      // Static assets are content-addressed. Marking them immutable is a
      // performance decision, not a security one, so it lives on its own rule.
      {
        source: '/:path*.(svg|png|jpg|jpeg|webp|avif|ico|woff|woff2)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
