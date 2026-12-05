/**
 * KNOuX solutions — the mission path's view of them.
 *
 * The solutions registry (`src/data/solutions.ts`) is the institution's
 * published catalogue: every mission's statement, who it suits, what is
 * usually in scope, what may be optional, the honest next step and the
 * relation graph into the other registries. It is tens of kilobytes of prose
 * and it is read on the server.
 *
 * The homepage's Mission Path draws four missions as a choice: a code, a
 * title, the business need in the visitor's words, the names of the core
 * layers and how many optional paths exist. That is the whole drawing. The
 * prose behind a mission belongs to the mission's own page.
 *
 * So the projection below is the registry's own records, narrowed to the
 * fields the path draws. Nothing here is authored: every value comes from
 * the registry, so the path and the mission page cannot disagree about what
 * a mission is called or where it leads.
 */

import { solutions, type SolutionGroup } from '@/data/solutions';

/** The fields the Mission Path draws. Everything else stays on the server. */
export type MissionSolution = {
  id: string;
  code: string;
  slug: string;
  group: SolutionGroup;
  title: string;
  index: string;
  /** The business need, in the visitor's words. */
  objective: string;
  /** The names of the layers that are usually in scope. */
  coreLabels: readonly string[];
  /** How many paths are explicitly optional. */
  optionalCount: number;
};

function project(solution: (typeof solutions)[number]): MissionSolution {
  return {
    id: solution.id,
    code: solution.code,
    slug: solution.slug,
    group: solution.group,
    title: solution.title,
    index: solution.index,
    objective: solution.objective,
    coreLabels: solution.core.map((layer) => layer.label),
    optionalCount: solution.optional.length,
  };
}

/** Every mission, in registry order, narrowed to what the path draws. */
export function missionSolutions(): readonly MissionSolution[] {
  return solutions.map(project);
}
