/**
 * KNOuX Awakening — the stage's view of the registry.
 *
 * The sequence performs five of the institution's systems, and it names them
 * by their real registry record: the code, the status, the family and the
 * route are the registry's own, so the sequence and the dossier a visitor
 * opens cannot disagree.
 *
 * It is a module of its own because of who reads it. The registry
 * (`src/data/software.ts`) is the published catalogue, and the sequence has no
 * reason to make a browser download it in order to draw five chips. The
 * projection below carries the fields the stage draws and the fields its
 * dialogue quotes — the registry's own capability statements, so a quoted
 * claim is the registry's claim and not a paraphrase.
 *
 * `lib/awakening/products.ts` remains the authority: it projects the registry
 * and checks that the projection is whole. This module reads that authority
 * on the server and hands the browser the part it draws.
 */

import {
  awakeningProducts,
  awakeningProductsAreComplete,
} from '@/lib/awakening/products';

export type AwakeningStageProduct = {
  id: string;
  code: string;
  index: string;
  name: string;
  shortName: string;
  family: string;
  discipline: string;
  status: string;
  tagline: string;
  /** The registry's own capability statements, quoted by the dialogue. */
  capabilities: readonly string[];
  /** The registry's own limitations, kept beside the capabilities. */
  limitations: readonly string[];
  route: string;
  logoSrc: string;
};

/**
 * True when the registry still maps one-to-one onto the sequence's
 * projection. The stage checks this before it plays: an incomplete registry
 * must produce the explicit error phase, never a fabricated product.
 *
 * It is a function, not a constant, so the answer is read at request time
 * rather than frozen when the module was first evaluated.
 */
export function awakeningStageIsComplete(): boolean {
  return awakeningProductsAreComplete();
}

/** The five systems the sequence performs, narrowed to what the stage draws. */
export function awakeningStageProducts(): readonly AwakeningStageProduct[] {
  return awakeningProducts.map((product) => ({
    id: product.id,
    code: product.code,
    index: product.index,
    name: product.name,
    shortName: product.shortName,
    family: product.family,
    discipline: product.discipline,
    status: product.status,
    tagline: product.tagline,
    capabilities: product.capabilities,
    limitations: product.limitations,
    route: product.route,
    logoSrc: product.logoSrc,
  }));
}
