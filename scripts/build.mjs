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
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const root = process.cwd();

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

const result = spawnSync(process.execPath, [join(root, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build', ...bundler, ...forwarded], {
  stdio: 'inherit',
  env: process.env,
});

process.exit(result.status ?? 1);
