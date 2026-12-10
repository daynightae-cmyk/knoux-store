import type { BuildWorkspaceState } from '@/lib/build/workspace-state';
import { workspaceFacts } from './workspace-facts';

/**
 * The Build landing foot strip, projected only from facts the workspace has
 * actually read. An unread value stays explicit: there is no CPU percentage,
 * disk figure, agent head-count or green "connected" badge to invent.
 *
 * This is a pure function of the canonical reducer state so the landing and
 * every operational surface agree, and so the honesty contract can be tested
 * without a browser.
 */

export type CommandOptions = { registryCount?: number | null };

/** A single fact in the landing foot strip: a small label and its read value. */
export type CommandStatusItem = { id: string; label: string; value: string };

/**
 * The approved references draw a status line along the foot of the frame. The
 * shell owns one for operational surfaces; the full-bleed landing hides that
 * chrome, so this compact projection carries the same measured facts instead.
 * The registry is counted only when the caller supplies a server measurement.
 */
export function buildCommandStatusBar(state: BuildWorkspaceState, options: CommandOptions = {}): CommandStatusItem[] {
  const facts = workspaceFacts(state, { registryCount: options.registryCount ?? undefined });
  return [
    { id: 'engine', label: 'Build Engine', value: facts.adapter },
    { id: 'runtime', label: 'Local Runtime', value: facts.runtime },
    {
      id: 'registry',
      label: 'Registry',
      value: facts.registryCount == null ? 'NOT MEASURED' : `${facts.registryCount} PRODUCTS`,
    },
    { id: 'verification', label: 'Verification', value: facts.verification },
    { id: 'deployment', label: 'Deployment', value: facts.deployment },
  ];
}
