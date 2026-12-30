/**
 * KNOuX software registry — the browser's view of it.
 *
 * The registry itself (`src/data/software.ts`) is the institution's published
 * catalogue: every product's capabilities, limitations, technologies, search
 * terms and repository evidence. It is tens of kilobytes of prose and it is
 * read on the server.
 *
 * This module is the projection the browser actually draws with. The home
 * page's System Field draws a topology of the systems and a dossier beside
 * it, so it needs each system's identity, its place on the orbit, and the
 * relation graph that lights a path between related systems. It needs none of
 * the evidence prose: that lives on the system's own dossier page, which
 * reads the registry on the server.
 *
 * So the projection is the registry's own records, narrowed to the fields the
 * field draws. Nothing here is authored: every value comes from the
 * registry, so the field and the dossier cannot disagree about a product's
 * name, its code, its status or where it sits.
 */

import { repositoryLedger, softwareProducts, type RepositoryRecord, type SoftwareProduct } from '@/data/software';

/** The fields the System Field draws. Everything else stays on the server. */
export type SoftwareFieldProduct = {
  id: string;
  code: string;
  slug: string;
  name: string;
  shortName: string;
  index: string;
  family: string;
  discipline: string;
  status: SoftwareProduct['status'];
  tagline: string;
  platform: string;
  /** The orbit and the angle the system is placed at. */
  topology: { orbit: 1 | 2 | 3; angleDeg: number };
  /** The registry's own relation graph, used to light a path between systems. */
  relatedIds: string[];
};

function project(product: SoftwareProduct): SoftwareFieldProduct {
  return {
    id: product.id,
    code: product.code,
    slug: product.slug,
    name: product.name,
    shortName: product.shortName,
    index: product.index,
    family: product.family,
    discipline: product.discipline,
    status: product.status,
    tagline: product.tagline,
    platform: product.platform,
    topology: { orbit: product.topology.orbit, angleDeg: product.topology.angleDeg },
    relatedIds: [...product.relatedIds],
  };
}

/** Every system, in registry order, narrowed to what the field draws. */
export function softwareFieldProducts(): readonly SoftwareFieldProduct[] {
  return softwareProducts.map(project);
}

/**
 * The fields the Project Rail draws: a code, a family, a status, a name and
 * the sentence that says what the system is for.
 */
export type SoftwareRailProduct = {
  id: string;
  code: string;
  slug: string;
  name: string;
  family: string;
  status: SoftwareProduct['status'];
  statement: string;
};

/** Every system, in registry order, narrowed to what the rail draws. */
export function softwareRailProducts(): readonly SoftwareRailProduct[] {
  return softwareProducts.map((product) => ({
    id: product.id,
    code: product.code,
    slug: product.slug,
    name: product.name,
    family: product.family,
    status: product.status,
    statement: product.statement,
  }));
}

/**
 * The fields the coin shelf draws (v2 `/products`): the coin's identity, the
 * record on its back, the stack and the real links.
 *
 * The registry itself stays on the server. Capabilities, limitations, evidence
 * notes and search terms belong to the dossier, which reads the catalogue
 * directly — the shelf only draws what a coin shows.
 */
export type SoftwareCoinProduct = {
  id: string;
  code: string;
  slug: string;
  name: string;
  shortName: string;
  family: string;
  status: SoftwareProduct['status'];
  statement: string;
  version?: string;
  technologies: readonly string[];
  repository: string;
  liveUrl?: string;
};

/** Every system, in registry order, narrowed to what the coin shelf draws. */
export function softwareCoinProducts(): readonly SoftwareCoinProduct[] {
  return softwareProducts.map((product) => ({
    id: product.id,
    code: product.code,
    slug: product.slug,
    name: product.name,
    shortName: product.shortName,
    family: product.family,
    status: product.status,
    statement: product.statement,
    ...(product.version ? { version: product.version } : {}),
    technologies: [...product.technologies],
    repository: product.repository,
    ...(product.liveUrl ? { liveUrl: product.liveUrl } : {}),
  }));
}

/**
 * The rows the ledger drawer draws. Repositories outside the KNOuX catalogue
 * are not listed — the drawer is the published form of the audit.
 */
export type SoftwareLedgerRow = {
  repository: string;
  classification: RepositoryRecord['classification'];
  basis: string;
  published: boolean;
};

export function softwareLedgerRows(): readonly SoftwareLedgerRow[] {
  return repositoryLedger
    .filter((record) => record.classification !== 'EXTERNAL / CLIENT / NON-KNOUX')
    .map((record) => ({
      repository: record.repository,
      classification: record.classification,
      basis: record.basis,
      published: record.published,
    }));
}
