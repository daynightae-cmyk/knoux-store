'use client';

import { useEffect } from 'react';
import { startAmbientDirector } from '@/lib/motion/ambient-director';

/**
 * Mounts the ambient governor once, for the whole site.
 *
 * It renders nothing: the governor speaks through `<html data-ambient>` and
 * the `knoux:ambient` event, so no part of the tree has to re-render when
 * the level changes.
 */
export function AmbientDirector() {
  useEffect(() => startAmbientDirector(), []);
  return null;
}
