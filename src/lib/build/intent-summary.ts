import type { BuildIntent } from './types';

/**
 * A compact, human-readable summary of a compiled intent.
 *
 * It is a module of its own because of who reads it. The compiler that
 * produces a `BuildIntent` reads the KNOuX registries -- every product,
 * service, WordPress entity, capability and solution the institution
 * publishes -- and those registries are tens of kilobytes of records. The
 * workspace header only needs to print a line about an intent that already
 * exists, so it reads the summary without the compiler's catalogue behind it.
 *
 * The summary is a pure function of the intent it is given. It never resolves
 * anything itself and never reads a registry, so it cannot disagree with the
 * compiler about what was found.
 */
export function summariseIntent(intent: BuildIntent): string {
  if (intent.confidence === 'empty') return 'NO SPECIFICATION READ';
  const parts: string[] = [];
  if (intent.productKind !== 'unknown') parts.push(intent.productKind.replace(/-/g, ' ').toUpperCase());
  if (intent.requestedStack.length) parts.push(intent.requestedStack.join(' + '));
  if (intent.languagePreferences.length) parts.push(intent.languagePreferences.join('/'));
  if (intent.deploymentTarget !== 'unknown') parts.push(intent.deploymentTarget.toUpperCase());
  return parts.length ? parts.join(' / ') : 'PARTIAL SPECIFICATION';
}
