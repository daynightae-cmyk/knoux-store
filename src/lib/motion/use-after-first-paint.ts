'use client';

import { useEffect, useState } from 'react';

/**
 * The page's own first frame comes first.
 *
 * The atmosphere of this site is beautiful and it is also expensive: the
 * nebula banks, the Earth limb, the orbital rings and the dust are several
 * surfaces the size of the sky, carrying gradient stacks, blurs and blend
 * modes. The renderer can paint them in a few milliseconds, but the
 * compositor has to rasterise every one of their tiles before the first
 * frame can be presented — and on a modest GPU that takes longer than the
 * visitor is willing to look at a blank screen.
 *
 * So the decoration waits. This hook reports false until the browser has
 * presented a frame of the page itself, and true afterwards. Everything the
 * hook guards is then mounted, and the visitor sees the content first and the
 * atmosphere arrive into it.
 *
 * The waiting is deliberately short: two animation frames. The point is not
 * to hide the atmosphere, it is to stop it from holding the opening hostage.
 */
export function useAfterFirstPaint(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const reveal = () => {
      if (!cancelled) setReady(true);
    };
    // The first animation frame runs before the frame it belongs to is
    // presented; the second one runs after it. Two frames is the shortest
    // honest answer to "has the page been shown yet?".
    const first = requestAnimationFrame(() => {
      const second = requestAnimationFrame(reveal);
      return () => cancelAnimationFrame(second);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(first);
    };
  }, []);

  return ready;
}
