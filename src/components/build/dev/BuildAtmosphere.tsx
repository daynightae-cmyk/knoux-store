'use client';

/**
 * BuildAtmosphere — the Build shell's name for the shared cosmic sky.
 *
 * The renderer itself lives in `@/components/cosmic/CosmicSky` so Build and
 * WordPress mount the exact same universe: real-clock day/night phases, event
 * pulses, storms and the activation lifecycle. This wrapper keeps the historic
 * component name and the `dev-cosmic-field` class that the shell CSS and the
 * atmosphere e2e contracts measure.
 */
import { CosmicSky } from '@/components/cosmic/CosmicSky';

export function BuildAtmosphere({ reduced }: Readonly<{ reduced: boolean }>) {
  // Owner directive 2027-01-01: Build keeps the deep violet-black Home-header
  // night palette at every hour and runs a stormier sky (lightning + thunder
  // present across all destinations).
  return <CosmicSky reduced={reduced} nightOnly className="dev-cosmic-field" />;
}
