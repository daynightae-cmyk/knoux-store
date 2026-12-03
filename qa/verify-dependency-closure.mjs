// Verifies that every dependency bump carried by a Dependabot pull request is
// present in a given git ref, by reading what the repository declares and what
// the lock files resolve.
//
// This is the check that makes closing the six pull requests safe: a pull
// request may be closed because its change landed somewhere else, but only
// if the landed state says so.
//
//   node qa/verify-dependency-closure.mjs --ref main
//
// It reads the declared pins out of the ref, and the resolved versions out of
// the lock files in the ref, so it says what the *repository* contains rather
// than what happens to be installed on this machine.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const refIndex = process.argv.indexOf('--ref');
const ref = refIndex > -1 ? process.argv[refIndex + 1] : 'main';
const root = process.cwd();

const git = (...args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 }).trim();

/** Reads a file out of a git ref rather than off disk. */
const readAt = (path, at = ref) => {
  try {
    return execFileSync('git', ['show', `${at}:${path}`], { cwd: root, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
  } catch {
    return null;
  }
};

/**
 * The pinned version of a Python package.
 *
 * The three places that pin a Python package spell it differently: a
 * requirements file says `httpx==0.29.0`, a `pyproject.toml` says
 * `"httpx==0.29.0",` and a `uv export` lock says `httpx==0.29.0 \` with a
 * line continuation. The quotes, the comma and the continuation are not part
 * of the pin, so they are stripped before the version is read.
 */
const pinned = (contents, name) => {
  if (!contents) return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const line = contents
    .split(/\r?\n/)
    .map((entry) => entry.trim().replace(/^["']|["'],?$/g, '').replace(/\\$/, '').trim())
    .find((entry) => new RegExp(`^${escaped}==`, 'i').test(entry));
  return line ? line.split('==')[1].trim() : null;
};

/** The declared range of an npm dependency, with the range prefix removed. */
const range = (contents, name) => {
  if (!contents) return null;
  const parsed = JSON.parse(contents);
  for (const field of ['dependencies', 'devDependencies']) {
    const spec = parsed[field]?.[name];
    if (spec) return String(spec).replace(/^[\^~>=<\s]*/, '').trim() || String(spec);
  }
  return null;
};

/** The version a package-lock resolves a package to. */
const locked = (contents, path) => {
  if (!contents) return null;
  const parsed = JSON.parse(contents);
  return parsed.packages?.[path]?.version ?? null;
};

const checks = [];
const record = (label, expected, actual, note) => checks.push({ label, expected, actual, note, ok: expected === actual });

const signalRequirements = readAt('requirements-signal.txt');
const rootPackage = readAt('package.json');
const rootLock = readAt('package-lock.json');
const bridgePackage = readAt('bridge/package.json');
const bridgeLock = readAt('bridge/package-lock.json');
const gatewayPyproject = readAt('gateway/pyproject.toml');
const gatewayLock = readAt('gateway/requirements.lock');

// #145 — the six-package signal dependency group.
for (const [name, version] of [
  ['httpx', '0.29.0'],
  ['pydantic', '2.14.4'],
  ['PyYAML', '6.0.4'],
  ['phonenumbers', '9.0.44'],
  ['pyarrow', '26.0.1'],
  ['osmium', '4.3.2'],
]) {
  record(`#145 requirements-signal.txt ${name}`, version, pinned(signalRequirements, name), 'declared pin');
}

// #146 — PyMuPDF.
record('#146 requirements-signal.txt PyMuPDF', '2.2', pinned(signalRequirements, 'PyMuPDF'), 'declared pin');

// #147 — polars.
record('#147 requirements-signal.txt polars', '2.2.0', pinned(signalRequirements, 'polars'), 'declared pin');

// #150 — ws in the bridge.
record('#150 bridge/package.json ws', '8.23.0', range(bridgePackage, 'ws'), 'declared range');
record('#150 bridge/package-lock.json ws', '8.23.0', locked(bridgeLock, 'node_modules/ws'), 'resolved lock');

// #151 — the npm dependency group. @vercel/oidc is transitive, so it is only
// in the lock; the rest are direct dependencies and are in both.
for (const [name, version] of [
  ['@vercel/connect', '2.9.6'],
  ['@axe-core/playwright', '4.14.1'],
  ['@electric-sql/pglite', '0.6.1'],
  ['@types/react', '19.3.3'],
  ['postcss', '8.5.34'],
]) {
  record(`#151 package.json ${name}`, version, range(rootPackage, name), 'declared range');
  record(`#151 package-lock.json ${name}`, version, locked(rootLock, `node_modules/${name}`), 'resolved lock');
}
record('#151 package-lock.json @vercel/oidc', '5.0.0', locked(rootLock, 'node_modules/@vercel/oidc'), 'transitive, resolved lock');
record('#151 package-lock.json @vercel/oidc-verify', '0.1.0', locked(rootLock, 'node_modules/@vercel/oidc-verify'), 'transitive, resolved lock');

// #144 — the gateway. The image installs gateway/requirements.lock, so the
// lock is the file that decides what actually ships.
record('#144 gateway/pyproject.toml fastmcp', '4.2.6', pinned(gatewayPyproject, 'fastmcp'), 'declared pin');
record('#144 gateway/pyproject.toml httpx', '0.29.0', pinned(gatewayPyproject, 'httpx'), 'declared pin');
record('#144 gateway/requirements.lock fastmcp', '4.2.6', pinned(gatewayLock, 'fastmcp'), 'Docker-facing lock');
record('#144 gateway/requirements.lock fastmcp-slim', '4.2.6', pinned(gatewayLock, 'fastmcp-slim'), 'Docker-facing lock');
record('#144 gateway/requirements.lock httpx', '0.29.0', pinned(gatewayLock, 'httpx'), 'Docker-facing lock');

const failed = checks.filter((check) => !check.ok);
for (const check of checks) {
  const mark = check.ok ? 'ok  ' : 'FAIL';
  console.log(`${mark}  ${check.label.padEnd(48)} expected=${check.expected}  actual=${check.actual}  (${check.note})`);
}
console.log('');
console.log(`ref: ${ref}   checks: ${checks.length}   passed: ${checks.length - failed.length}   failed: ${failed.length}`);
console.log(`head: ${git('rev-parse', ref)}`);
if (failed.length) process.exitCode = 1;
