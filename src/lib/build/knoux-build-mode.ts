/**
 * KNOuX product modes — how the SAME canonical provider engine is driven.
 *
 * They are not foundation models and never replace provider/model selection:
 * every pass routes through the existing prepare/stream/generate pipeline
 * with the same auth, quotas, abort and evidence rules.
 *
 * The identity of a mode is separated from the PRO role chain that drives it.
 * The workspace reducer has to know which mode is selected on every pass, and
 * the switcher has to name them; the five role prompts are several kilobytes
 * of text that only the planner needs. A visitor who opens Build and never
 * plans must not download the prompts to be told which mode is selected.
 */
export const KNOUX_BUILD_MODES = ['PRO', 'STANDARD'] as const;
export type KnouxBuildMode = (typeof KNOUX_BUILD_MODES)[number];

export const KNOUX_MODE_LABELS: Record<KnouxBuildMode, string> = {
  PRO: 'KNOUX PRO',
  STANDARD: 'KNOUX Standard',
};

export const KNOUX_MODE_DESCRIPTIONS: Record<KnouxBuildMode, string> = {
  PRO: 'Multi-agent orchestration · five measured provider passes',
  STANDARD: 'Efficient single-pass engineering flow',
};

export function isKnouxBuildMode(value: unknown): value is KnouxBuildMode {
  return KNOUX_BUILD_MODES.some((mode) => mode === value);
}
