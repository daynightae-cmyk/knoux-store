/**
 * Shared contract between the V3 intro host (`KnouxIntroV3`) and the shell's
 * replay affordance (`ReplayFilmButton`).
 *
 * The intro runtime is the prebuilt, code-split build under
 * `public/vendor/knoux-identity/` (built from the repository copy in
 * `vendor/knoux-identity-src`). `knoux-identity.iife.js` is a small classic
 * bootstrap that publishes `window.KNOuXIdentity` and lazily imports
 * `knoux-runtime.js` + `chunks/*.js` on the first `mount()`; the split keeps
 * every shipped file under the 500 KB public-asset budget while `?splash=off`
 * and returning visitors still fetch nothing from `chunks/`. Nothing here
 * imports the runtime: the host loads the script on the client and exposes the
 * live API on `window.__knouxIntro` so the shell can trigger a replay without
 * a second mount or a React-controlled intro.
 */

export const KNOUX_INTRO_SRC = '/vendor/knoux-identity/knoux-identity.iife.js';

/** Window event dispatched whenever the runtime state (or availability) changes. */
export const KNOUX_INTRO_STATE_EVENT = 'knoux:intro-state';

/**
 * The V3 mascot's resting place: the real physical K key in the Home hero
 * (`AwakeningLauncher` variant="hero", `button.awakening-key`).
 *
 * Why not the header brand link: V3's `homeSpot()` parks the mascot `76 * s` px
 * above the target's centre. Measured on the live 1672x941 Home, `.brand` sits
 * at y=24 (78px fixed header) so the mascot centre lands at y=-7 and its
 * canvas box at y=-94..40: clipped by the viewport top and intersecting the
 * header. The hero key (rect y=315..409) puts the mascot directly above it
 * (spot y=277, feet ~313) - the exact V3 home composition, with the key's own
 * click action untouched (V3's listener is passive). Routes without the hero
 * key resolve to null, which is V3's built-in bottom-corner mascot.
 */
export const KNOUX_MASCOT_TARGET = '[data-knoux-key="hero"], .awakening-key';

/**
 * The V3 mascot stays out of the way of open dialogs and of the Build mascot
 * dock (`MascotDock`, `[data-kx-mascot]`), which owns the bottom corner on
 * `/build` routes. The dock is never removed or hidden by the intro.
 */
export const KNOUX_HIDE_MASCOT_WHEN = 'dialog[open],[aria-modal="true"],[data-kx-mascot]';

export type KnouxIntroState = {
  state: string;
  paused?: boolean;
  muted?: boolean;
  reducedMotion?: boolean;
  quiet?: boolean;
  time?: number;
  presence?: string;
  quality?: string;
  pausedByHidden?: boolean;
};

export type KnouxIntroApi = {
  getState: () => KnouxIntroState;
  replay?: (options?: { quiet?: boolean }) => void;
  setMascotTarget?: (target: string | Element | null) => void;
  setPresence?: (presence: 'auto' | 'full' | 'calm' | 'hidden') => void;
  destroy?: () => void;
};

type IntroWindow = Window & {
  KNOuXIdentity?: { mount: (options: Record<string, unknown>) => Promise<KnouxIntroApi> };
  __knouxBooted?: boolean;
  __knouxIntro?: KnouxIntroApi | null;
};

/** Read the live runtime API, if the intro has been mounted in this tab. */
export function readKnouxIntro(): KnouxIntroApi | null {
  if (typeof window === 'undefined') return null;
  const runtime = (window as IntroWindow).__knouxIntro;
  return runtime && typeof runtime.getState === 'function' ? runtime : null;
}
