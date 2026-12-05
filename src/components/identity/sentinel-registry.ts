/**
 * KNOuX Sentinel registry read.
 *
 * The Sentinel's light is counted from the real software and lab registries —
 * the same registries the rest of the site publishes from. Nothing here
 * invents a number, a capability or a product: an empty registry reports
 * zero.
 *
 * It is a module of its own because of who reads it. The registries are the
 * institution's catalogue: tens of kilobytes of published records that the
 * browser has no reason to download in order to draw a mascot. The read
 * happens on the server, and the reading -- a few numbers and the real
 * product codes -- is handed to the client components that draw from it. A
 * visitor on any page that does not publish the catalogue therefore never
 * pays for it.
 *
 * The module is pure and deterministic: it uses no runtime entropy, touches
 * no DOM and performs no I/O, so the same inputs always produce the same
 * reading on every machine and in every test.
 */

import { labEntities, softwareProducts } from '@/data/software';
import type { EntityStatus } from '@/lib/entities';

export type RegistryRead = {
  /** Every real software and lab record the Sentinel knows about. */
  total: number;
  counts: Readonly<Record<EntityStatus, number>>;
  /** 0..1 share of records that have actually shipped, not promised. */
  shippedShare: number;
  /** Real product codes, in registry order. */
  codes: readonly string[];
};

let registry: RegistryRead | null = null;

/**
 * Counted straight from the KNOuX registries. This is the Sentinel's telemetry
 * and it is deliberately honest: an empty registry reports zero, and nothing
 * here is hard-coded to look busy.
 */
export function sentinelRegistry(): RegistryRead {
  if (registry) return registry;
  const codes: string[] = [];
  const counts = {
    canonical: 0,
    active: 0,
    'release-candidate': 0,
    'in-development': 0,
    research: 0,
    service: 0,
    planned: 0,
  } satisfies Record<EntityStatus, number>;

  for (const product of softwareProducts) {
    counts[product.status] += 1;
    codes.push(product.code);
  }
  for (const entity of labEntities()) {
    counts[entity.status] += 1;
    codes.push(entity.code);
  }

  const total = codes.length;
  registry = {
    total,
    counts,
    shippedShare: total === 0 ? 0 : (counts.active + counts['release-candidate']) / total,
    codes,
  };
  return registry;
}
