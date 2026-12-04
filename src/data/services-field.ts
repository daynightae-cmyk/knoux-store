/**
 * KNOuX services — the browser's view of the system and discipline records.
 *
 * The services catalogue (`src/data/services.ts`) publishes every web system
 * type and every creative discipline: their statements, their capabilities,
 * their disciplines, their artefacts, their deliverables, their principles and
 * their relation graph. It is the largest catalogue the institution holds and
 * it is read on the server.
 *
 * Two surfaces draw from it. The Web page's System Blueprint draws the six
 * system types as an architecture: a code, a title, a short name and the
 * sentence that says what the system is for. The Creative page's Material Lab
 * draws the eight disciplines: a code, a title, the statement, the
 * deliverables and the principles behind them.
 *
 * So the projections below are the catalogue's own records, narrowed to what
 * each surface draws. Nothing here is authored: every value comes from the
 * catalogue, so the blueprint and the system dossier cannot disagree about
 * what a system type is.
 */

import { creativeDisciplines, webSystems } from '@/data/services';

/** The fields the System Blueprint draws. */
export type WebSystemBlueprint = {
  id: string;
  code: string;
  slug: string;
  title: string;
  shortName: string;
  statement: string;
};

/** The fields the Material Lab draws. */
export type CreativeMaterialDiscipline = {
  id: string;
  code: string;
  slug: string;
  title: string;
  statement: string;
  deliverables: readonly string[];
  principles: readonly string[];
};

/** Every system type, in catalogue order, narrowed to what the blueprint draws. */
export function webSystemBlueprints(): readonly WebSystemBlueprint[] {
  return webSystems.map((system) => ({
    id: system.id,
    code: system.code,
    slug: system.slug,
    title: system.title,
    shortName: system.shortName,
    statement: system.statement,
  }));
}

/** Every discipline, in catalogue order, narrowed to what the lab draws. */
export function creativeMaterialDisciplines(): readonly CreativeMaterialDiscipline[] {
  return creativeDisciplines.map((discipline) => ({
    id: discipline.id,
    code: discipline.code,
    slug: discipline.slug,
    title: discipline.title,
    statement: discipline.statement,
    deliverables: discipline.deliverables,
    principles: discipline.principles,
  }));
}
