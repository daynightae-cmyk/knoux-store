'use client';

import { usePathname } from 'next/navigation';
import { CosmicSky } from '@/components/cosmic/CosmicSky';

/**
 * UnifiedKOSmos — one living sky for the whole KNOuX Store.
 *
 * Owner directive 2026-12-25: "the platform is one constellation of beauty;
 * the Build section, the Home header and every public page share one
 * background style."
 *
 * The site carried two skies: the root StoreStarfield (240 quiet stars) and
 * the CosmicSky that Build and WordPress mount (nebula banks, two star
 * depths, ringed worlds, meteors, storms and a real-clock palette). The
 * public pages never got the richer sky, so the platform read as two
 * products. CosmicSky's own header says it is "the one living sky shared by
 * Build and WordPress" — this completes that promise for every public route.
 *
 * Scope guards (the locks stay locked):
 * - /build/* keeps its shell-mounted CosmicSky (R3Shell) untouched — same
 *   component, so the sky is already identical there.
 * - /wordpress/* is LOCKED: it hides the root starfield and mounts its own
 *   WordPressCosmos; nothing here mounts or changes on those routes.
 * - The locked Home header (SiteHeader, z-80) and the Splash/Intro overlay
 *   render above the sky; the sky is a fixed z-20 canvas behind them, so
 *   their composition, colors and behavior are unchanged. The Home hero
 *   keeps its own arrival composition — the sky is the canvas behind it.
 * - The root StoreStarfield hides itself on these routes through the
 *   existing body:has(.dev-cosmic-field) rule; on Build/WordPress routes it
 *   is not affected because this component renders nothing there.
 */
export function UnifiedKOSmos() {
  const pathname = usePathname() ?? '/';
  const isBuild = pathname === '/build' || pathname.startsWith('/build/');
  const isWordPress = pathname === '/wordpress' || pathname.startsWith('/wordpress/');
  if (isBuild || isWordPress) return null;
  return <CosmicSky className="kx-unified-sky" />;
}