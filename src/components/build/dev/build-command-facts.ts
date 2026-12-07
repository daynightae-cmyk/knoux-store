import type { BuildWorkspaceState } from '@/lib/build/workspace-state';
import { workspaceFacts } from './workspace-facts';

/**
 * The command rails on the Build landing, projected from facts the workspace
 * has actually read.
 *
 * The approved reference (KNOUX Build Command Stage-13) carries side rails:
 * Build Status and the active project on the left, the pipeline, providers and
 * agents on the right, and a status bar along the foot. This module is the
 * honest version of that composition. Every value is either a field the
 * workspace state already holds or a plain statement that it has not been
 * read -- there is no CPU percentage, no disk figure, no agent head-count and
 * no "connected" badge, because the workspace does not measure any of them and
 * inventing them would be the exact failure the reference review was written to
 * catch.
 *
 * It is a pure function of state so it can be read (and tested) without a
 * browser, and so a rail cannot disagree with a surface: both read the one
 * reducer.
 */

export type CommandRow = { label: string; value: string };

export type CommandCard = {
  id: string;
  title: string;
  side: 'left' | 'right';
  rows: CommandRow[];
};

export type CommandOptions = { registryCount?: number | null };

/** A single fact in the landing foot strip: a small label and its read value. */
export type CommandStatusItem = { id: string; label: string; value: string };

/** A commit is only ever shown at its short width; the full hash is never folded to a guess. */
function shortSha(sha: string | null | undefined): string | null {
  if (!sha) return null;
  return sha.length > 7 ? sha.slice(0, 7) : sha;
}

/**
 * The working tree, stated as measured. `null` means Git answered and the tree
 * was not compared; `false` on `available` means Git could not answer at all.
 * Neither is rendered as "clean".
 */
function workingTree(state: BuildWorkspaceState): string {
  const git = state.git;
  if (!git) return 'NOT MEASURED';
  if (git.available === false) return 'GIT UNAVAILABLE';
  if (git.dirty === true) return 'UNCOMMITTED';
  if (git.dirty === false) return 'CLEAN';
  return 'NOT MEASURED';
}

export function buildCommandCards(state: BuildWorkspaceState, options: CommandOptions = {}): CommandCard[] {
  const facts = workspaceFacts(state, { registryCount: options.registryCount ?? undefined });
  const refused = state.access === 'refused';
  const project = state.project;
  const branch = project?.currentBranch ?? state.git?.branch ?? null;
  const head = shortSha(project?.headSha ?? state.git?.headSha);
  const providers = state.ai.providers;
  const configured = providers.filter((provider) => provider.configured).length;

  const providerRows: CommandRow[] = providers.length
    ? providers
        .slice(0, 6)
        .map((provider) => ({ label: provider.displayName, value: provider.status.toUpperCase() }))
    : [{ label: 'Detected', value: refused ? 'STATE WITHHELD' : 'NONE DETECTED' }];

  return [
    {
      id: 'status',
      title: 'Build Status',
      side: 'left',
      rows: [
        { label: 'Engine', value: facts.adapter },
        { label: 'Environment', value: facts.environment },
        { label: 'Workspace', value: project ? 'MOUNTED' : refused ? 'SIGN-IN REQUIRED' : 'NO PROJECT' },
        { label: 'Runtime', value: facts.runtime },
      ],
    },
    {
      id: 'project',
      title: 'Active Project',
      side: 'left',
      rows: [
        { label: 'Name', value: facts.project },
        { label: 'Root', value: project?.root ?? (refused ? 'WITHHELD' : 'NOT REPORTED') },
        { label: 'Framework', value: project?.framework ?? 'NOT REPORTED' },
        { label: 'Branch', value: branch ?? 'NOT REPORTED' },
        { label: 'HEAD', value: head ?? 'NOT REPORTED' },
        { label: 'Working tree', value: workingTree(state) },
        {
          label: 'Registry',
          value: facts.registryCount == null ? 'NOT MEASURED' : `${facts.registryCount} PRODUCTS`,
        },
      ],
    },
    {
      id: 'pipeline',
      title: 'Build Pipeline',
      side: 'right',
      rows: [
        { label: 'Stage', value: state.engineering.stage },
        { label: 'Plan', value: state.engineering.plan ? 'PLANNED' : 'NO PLAN' },
        { label: 'Route', value: facts.provider },
        { label: 'Verification', value: facts.verification },
      ],
    },
    {
      id: 'providers',
      title: 'Providers',
      side: 'right',
      rows: [
        { label: 'Configured', value: providers.length ? `${configured}/${providers.length}` : 'NONE DETECTED' },
        ...providerRows,
      ],
    },
    {
      id: 'agents',
      title: 'Agents',
      side: 'right',
      rows: [
        { label: 'Default agent', value: state.ai.defaultAgentId ?? 'NONE SELECTED' },
        { label: 'Build mode', value: state.ai.buildMode },
        { label: 'Task mode', value: state.ai.mode.toUpperCase() },
        { label: 'Execution', value: state.ai.executionMode.toUpperCase() },
      ],
    },
  ];
}

/**
 * The landing foot strip.
 *
 * The approved references (KNOUX Build Command Stage-13, One Platform Command
 * Hub-7) both draw a status line along the very foot of the frame. The shell
 * already owns one for the operational surfaces, but the full-bleed landing
 * hides it so nothing crowds the scene. This is that line, projected from the
 * same workspace facts the rails read and returned as plain items so it can be
 * read (and tested) without a browser. No value is invented: a fact the
 * workspace has not read is stated as unread, and the registry is only counted
 * when the caller passed a measured count.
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


