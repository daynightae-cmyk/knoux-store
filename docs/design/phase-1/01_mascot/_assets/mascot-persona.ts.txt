/**
 * The KNOUX persona — the one voice the mascot speaks with.
 *
 * The persona text lives in `knoux-mascot-persona.ar-EG.json` (owner-authored,
 * 2026-12-31): states, intents, per-page voices, events and the serious set.
 * This module is the typed loader and the line chooser. The owner's rules are
 * enforced by the caller (MascotRuntime): 20 s between automatic bubbles, at
 * most four per page, no repeat within the last 30 lines, and no jokes in
 * errors, payment, deletion or visitor frustration — there the serious set
 * speaks plainly and offers the next step.
 *
 * Nothing here invents a fact: the persona carries voice, not data.
 */

import persona from '@/data/knoux-mascot-persona.ar-EG.json';

type PersonaJson = {
  locale: string;
  version: number;
  name: string;
  states: Record<string, string[]>;
  intents: Record<string, string[]>;
  pages: Record<string, { enter: string[]; act?: string[] }>;
  events: Record<string, string[]>;
  serious: Record<string, string[]>;
  rules: {
    minSecondsBetweenBubbles: number;
    maxAutoBubblesPerPage: number;
    noRepeatLast: number;
    idleAfterSeconds: number;
    userCanMute: boolean;
    noJokesIn: string[];
    neverCoverContent: boolean;
  };
};

export const PERSONA = persona as PersonaJson;

/** The rules the caller must honour, at their declared values. */
export const PERSONA_RULES = PERSONA.rules;

function linesOf(key: string): readonly string[] {
  if (key.startsWith('serious.')) return PERSONA.serious[key.slice('serious.'.length)] ?? [];
  return PERSONA.states[key] ?? PERSONA.intents[key] ?? PERSONA.events[key] ?? [];
}

export type PageVoice = { enter: readonly string[]; act: readonly string[] };

/**
 * The page voice. `route` is a pathname; the persona keys match the world
 * names (home, software, wordpress, patterns, web, creative, growth,
 * solutions, build, labs, company, composer). Unlisted routes fall back to
 * the idle state — the mascot says nothing page-specific about a page the
 * owner has not written a line for.
 */
export function pageVoice(route: string): PageVoice {
  const id = route === '/' ? 'home' : route.split('/')[1] ?? '';
  const page = PERSONA.pages[id];
  if (page) return { enter: page.enter, act: page.act ?? page.enter };
  return { enter: PERSONA.states.idle, act: PERSONA.states.idle };
}

/**
 * A rotating, no-repeat line chooser. Returns undefined only when the key has
 * no lines. `counter` is the caller-owned rotation; `recent` is what the
 * mascot already said (newest first) and is never repeated within
 * `rules.noRepeatLast`.
 */
export function pick(
  key: string,
  counter: number,
  recent: readonly string[],
): string | undefined {
  const lines = linesOf(key);
  if (lines.length === 0) return undefined;
  for (let step = 0; step < lines.length; step += 1) {
    const line = lines[(Math.abs(counter) + step) % lines.length] as string;
    if (!recent.slice(0, PERSONA.rules.noRepeatLast).includes(line)) return line;
  }
  return undefined;
}
