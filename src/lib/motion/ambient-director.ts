/**
 * The ambient director.
 *
 * One governor for every decorative surface on the site. It answers a single
 * question — how much continuous motion can this host afford right now — and
 * publishes the answer twice:
 *
 *   1. as `data-ambient` on `<html>`, so CSS can switch the expensive
 *      decoration off without a JavaScript round trip;
 *   2. as a `knoux:ambient` event, so the scripted canvases (the sky, the
 *      living mark) can change their own budgets.
 *
 * The levels, in order:
 *
 *   `full`  — everything moves.
 *   `calm`  — the motion that forces the renderer to repaint a large,
 *             filtered or blended surface is paused; the motion that only
 *             transforms or fades a layer keeps running.
 *   `still` — the cheapest decoration is paused too.
 *
 * The level governs what the atmosphere may *spend*, not whether it lives.
 * The identity surfaces — the sky and the living mark — keep a bounded
 * heartbeat at every level and stop for one reason alone: the visitor asked
 * for less motion. A host that is merely slow must not be able to delete the
 * product's own identity with a measurement.
 *
 * The page opens in `calm` and is promoted only when the host has been
 * measured to keep up. A page that hangs on open is a page the visitor has
 * not been given yet, so the atmosphere is earned after the first frame, not
 * before it.
 */

export type AmbientLevel = 'still' | 'calm' | 'full';

export const AMBIENT_EVENT = 'knoux:ambient';

/** The order is meaningful: a level is only ever moved one step at a time. */
const LADDER: readonly AmbientLevel[] = ['still', 'calm', 'full'];

let level: AmbientLevel = 'full';
const listeners = new Set<(level: AmbientLevel) => void>();

/** The current level. `full` on the server, where nothing is measured yet. */
export function ambientLevel(): AmbientLevel {
  return level;
}

/** Subscribe to level changes. The listener is called with the new level. */
export function onAmbientLevel(listener: (level: AmbientLevel) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function publish(next: AmbientLevel): void {
  if (next === level) return;
  level = next;
  const root = document.documentElement;
  root.dataset.ambient = next;
  for (const listener of listeners) {
    try {
      listener(next);
    } catch {
      // A listener that fails must not take the governor down with it.
    }
  }
  window.dispatchEvent(new CustomEvent<AmbientLevel>(AMBIENT_EVENT, { detail: next }));
}

/** The host's own verdict before anything is measured. */
export function ambientCeiling(facts: { reducedMotion: boolean; cores: number; memory: number }): AmbientLevel {
  if (facts.reducedMotion) return 'still';
  // A host with one or two processors, or with two gigabytes of memory or
  // less, is never promoted to the full atmosphere: the first measurement
  // window can look healthy on a host that cannot hold it, and the visitor
  // pays for that in the frame they are waiting for. A host that does not
  // report its size is not judged by it — an unknown is not a verdict.
  if (facts.cores > 0 && facts.cores <= 2) return 'calm';
  if (facts.memory > 0 && facts.memory <= 2) return 'calm';
  return 'full';
}

/**
 * The level a host may not go above.
 *
 * The ceiling bounds the atmosphere; it never raises it. A host that is
 * measured to be slow may still be brought down to `still` — the ceiling is
 * a maximum, not a floor.
 */
export function capToCeiling(level: AmbientLevel, ceiling: AmbientLevel): AmbientLevel {
  return LADDER.indexOf(level) > LADDER.indexOf(ceiling) ? ceiling : level;
}

type Verdict = { fps: number; at: number };

/**
 * Decides the level from a measured frame rate.
 *
 * Promotion needs a healthy margin and two consecutive samples, so a single
 * lucky window cannot switch the whole site into its most expensive mode.
 * Demotion needs two bad samples in a row, so one dropped frame during a
 * scroll never takes the atmosphere away.
 */
export function decideAmbientLevel(
  current: AmbientLevel,
  samples: readonly Verdict[],
  now: number,
): AmbientLevel {
  if (samples.length < 2) return current;
  const recent = samples.slice(-2);
  const fps = recent.reduce((sum, sample) => sum + sample.fps, 0) / recent.length;
  const index = LADDER.indexOf(current);
  if (fps < 12) return index > 0 ? LADDER[index - 1] : current;
  if (fps < 24) return current === 'full' ? 'calm' : current;
  if (fps >= 45) {
    // The first promotion waits for the opening to have settled; a promotion
    // and a demotion must not happen inside one breath.
    if (current === 'calm' && now - samples[0].at < 1200) return current;
    return index < LADDER.length - 1 ? LADDER[index + 1] : current;
  }
  return current;
}

/**
 * Starts the governor. It measures the frame rate, moves one step at a time
 * and stops sampling while the tab is hidden.
 *
 * The visitor's own preference outranks every measurement, in both
 * directions: asking for less motion stills the page at once, and taking the
 * request back restores the atmosphere. A governor that latched its verdict
 * would leave a visitor who changed their mind staring at a page that never
 * moved again.
 */
export function startAmbientDirector(): () => void {
  if (typeof window === 'undefined') return () => {};

  const root = document.documentElement;
  root.dataset.ambient = 'calm';
  level = 'calm';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // What the host says about itself, before a single frame has been
  // measured. A browser that does not report its size is not judged by it.
  const hostCores = navigator.hardwareConcurrency || 0;
  const hostMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 0;
  const ceiling = () => ambientCeiling({ reducedMotion: reduce.matches, cores: hostCores, memory: hostMemory });
  const samples: Verdict[] = [];
  let frames = 0;
  let windowStart = performance.now();
  let animation = 0;
  let running = false;

  const tick = (now: number) => {
    frames += 1;
    const elapsed = now - windowStart;
    if (elapsed >= 1200) {
      samples.push({ fps: (frames * 1000) / elapsed, at: now });
      frames = 0;
      windowStart = now;
      // The measurement may raise the atmosphere; the ceiling may not be
      // raised by it.
      const next = capToCeiling(decideAmbientLevel(level, samples, now), ceiling());
      publish(next);
    }
    if (running) animation = requestAnimationFrame(tick);
  };

  const start = () => {
    if (running) return;
    running = true;
    frames = 0;
    windowStart = performance.now();
    animation = requestAnimationFrame(tick);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(animation);
  };

  /**
   * The ceiling is re-read whenever the preference changes, not once at
   * mount: a page opened under `reduce` and then handed back to the visitor
   * must start moving again.
   */
  const applyCeiling = () => {
    if (ceiling() === 'still') {
      stop();
      publish('still');
      return;
    }
    if (level === 'still') publish('calm');
    if (!running) start();
  };

  const onVisibility = () => {
    if (document.hidden) stop();
    else if (!reduce.matches) start();
  };

  reduce.addEventListener('change', applyCeiling);
  document.addEventListener('visibilitychange', onVisibility);

  applyCeiling();
  return () => {
    stop();
    reduce.removeEventListener('change', applyCeiling);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
