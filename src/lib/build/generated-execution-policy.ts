import path from 'node:path';

/**
 * Whether trusted static execution is actually available on this host.
 *
 * The enable flag alone is not enough: execution writes real files and spawns
 * a preview process, so the host must also name a dedicated absolute storage
 * root. A missing flag, a relative path or a filesystem root all refuse
 * instead of silently falling back to a directory the operator did not choose.
 */
export type GeneratedExecutionReadiness =
  | { enabled: true; root: string }
  | { enabled: false; status: 503; message: string };

export function generatedExecutionReadiness(
  env: Record<string, string | undefined> = process.env,
): GeneratedExecutionReadiness {
  if (env.KNOUX_WRITE_EXECUTOR_ENABLED !== '1') {
    return {
      enabled: false,
      status: 503,
      message: 'Static execution is disabled on this host. Set KNOUX_WRITE_EXECUTOR_ENABLED=1 to enable.',
    };
  }
  const root = env.KNOUX_GENERATED_PROJECTS_ROOT;
  if (!root || !path.isAbsolute(root) || path.parse(root).root === path.resolve(root)) {
    return {
      enabled: false,
      status: 503,
      message:
        'Static execution requires a dedicated absolute KNOUX_GENERATED_PROJECTS_ROOT that is not a filesystem root.',
    };
  }
  return { enabled: true, root };
}
