/**
 * Chooses the production bundler for this checkout.
 *
 * Turbopack is the default and stays the default wherever `node_modules` is a
 * real directory. When `node_modules` is a junction into a sibling checkout,
 * Turbopack cannot resolve the Next.js package from the worktree, and the only
 * root it accepts for that layout is the shared checkout — which would write a
 * foreign build directory into a checkout this task must not touch. In that
 * layout webpack is used instead; it resolves the same packages through the
 * junction and writes its build into the worktree only.
 */
import { lstatSync, realpathSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';

const root = process.cwd();

function git(args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

function sharedNodeModules() {
  try {
    const link = lstatSync(join(root, 'node_modules'));
    if (!link.isSymbolicLink()) return false;
    return !realpathSync(join(root, 'node_modules')).startsWith(root);
  } catch {
    return false;
  }
}

const forwarded = process.argv.slice(2).filter((arg) => arg !== '--webpack');
const bundler = sharedNodeModules() ? ['--webpack'] : [];

if (sharedNodeModules()) {
  process.stdout.write('build: shared node_modules junction detected, using the webpack bundler.\n');
}

// WP-R12: stamp the build so /api/version can name the exact commit even when
// Vercel's git system variables are absent (local `next start`, CLI builds).
const buildEnv = { ...process.env };
buildEnv.BUILD_TIMESTAMP ||= new Date().toISOString();
buildEnv.KNOUX_BUILD_COMMIT ||= buildEnv.VERCEL_GIT_COMMIT_SHA || git(['rev-parse', 'HEAD']);
buildEnv.KNOUX_BUILD_BRANCH ||= buildEnv.VERCEL_GIT_COMMIT_REF || git(['rev-parse', '--abbrev-ref', 'HEAD']);

const result = spawnSync(process.execPath, [join(root, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build', ...bundler, ...forwarded], {
  stdio: 'inherit',
  env: buildEnv,
});

process.exit(result.status ?? 1);
