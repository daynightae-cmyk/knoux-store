/** Project inspection and public clone. No install, script or package execution. */
import { promises as fs } from 'node:fs';
import type { Dirent } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { resolveInsideRoot, realpathInside } from './policy.js';

const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage', 'bridge']);
const MAX_DEPTH = 7;
const MAX_FILES = 2000;
const MAX_LINE_COUNT_BYTES = 128 * 1024;
const MAX_READ_BYTES = 8 * 1024 * 1024;
const SOURCE_FILE = /\.(?:tsx?|jsx?|mjs|css|json|md)$/;
const LANGUAGES: Record<string, string> = {
  '.ts': 'typescript', '.tsx': 'typescript',
  '.js': 'javascript', '.jsx': 'javascript', '.mjs': 'javascript',
  '.md': 'markdown', '.json': 'json', '.css': 'css',
};
const LOCKFILES = [['package-lock.json', 'npm'], ['pnpm-lock.yaml', 'pnpm'], ['yarn.lock', 'yarn'], ['bun.lock', 'bun']] as const;
/** Fixed system Git locations only; the executable is never resolved through the user PATH. */
const GIT_BINARIES = process.platform === 'win32'
  ? [String.raw`C:\Program Files\Git\cmd\git.exe`, String.raw`C:\Program Files\Git\bin\git.exe`, String.raw`C:\Program Files (x86)\Git\cmd\git.exe`]
  : ['/usr/bin/git', '/usr/local/bin/git', '/opt/homebrew/bin/git'];

type ProjectFile = { path: string; bytes: number; lines: number | null; language: string; role: 'documentation' | 'manifest' | 'source' };
type Manifest = { name?: string; scripts?: Record<string, string>; dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
type Dependency = { name: string; version: string; dev: boolean };
type WalkState = { current: string; files: ProjectFile[]; remainingReadBytes: number };

export function publicRepository(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const match = /^https:\/\/github\.com\/([A-Za-z0-9][A-Za-z0-9-]{0,38})\/(\w[\w.-]{0,99})$/.exec(input);
  if (!match || ['.', '..'].includes(match[2]) || match[2].endsWith('.')) return null;
  return `https://github.com/${match[1]}/${match[2]}`;
}
export async function projectRoot(root: string, relative: string): Promise<string> {
  const result = resolveInsideRoot(root, relative);
  if (!result.ok || !result.absolute) throw new Error('Project path must stay inside the configured bridge root.');
  const canonical = realpathInside(root, result.absolute);
  if (!(await fs.stat(canonical)).isDirectory()) throw new Error('Project path is not a directory.');
  return canonical;
}
function language(file: string): string { return LANGUAGES[path.extname(file)] ?? 'text'; }
function roleFor(file: string): ProjectFile['role'] {
  if (file.endsWith('.md')) return 'documentation';
  if (file === 'package.json') return 'manifest';
  return 'source';
}
function frameworkFor(dependencies: Dependency[]): string | null {
  if (dependencies.some((dependency) => dependency.name === 'next')) return 'Next.js';
  if (dependencies.some((dependency) => dependency.name === 'react')) return 'React';
  return null;
}
function skippedEntry(entry: Dirent, depth: number): boolean {
  if (entry.isSymbolicLink() || entry.name.startsWith('.')) return true;
  if (entry.name === 'node_modules') return true;
  return depth === 0 && SKIP.has(entry.name);
}
async function readLineCount(state: WalkState, full: string, size: number): Promise<number | null> {
  if (size > MAX_LINE_COUNT_BYTES || size > state.remainingReadBytes) return null;
  const content = await fs.readFile(realpathInside(state.current, full), 'utf8');
  state.remainingReadBytes -= size;
  return content.length === 0 ? 0 : content.split('\n').length;
}
async function addFile(state: WalkState, full: string): Promise<void> {
  const stat = await fs.stat(full);
  const file = path.relative(state.current, full).split(path.sep).join('/');
  const lines = await readLineCount(state, full, stat.size);
  state.files.push({ path: file, bytes: stat.size, lines, language: language(file), role: roleFor(file) });
}
async function visitEntry(state: WalkState, entry: Dirent, full: string, depth: number): Promise<void> {
  if (entry.isDirectory()) { await walk(state, full, depth + 1); return; }
  if (entry.isFile() && SOURCE_FILE.test(entry.name)) await addFile(state, full);
}
async function walk(state: WalkState, dir: string, depth: number): Promise<void> {
  if (depth > MAX_DEPTH || state.files.length >= MAX_FILES) return;
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (state.files.length >= MAX_FILES) break;
    if (skippedEntry(entry, depth)) continue;
    await visitEntry(state, entry, path.join(dir, entry.name), depth);
  }
}
function dependencyList(manifest: Manifest): Dependency[] {
  const runtime = Object.entries(manifest.dependencies ?? {}).map(([name, version]) => ({ name, version, dev: false }));
  const development = Object.entries(manifest.devDependencies ?? {}).map(([name, version]) => ({ name, version, dev: true }));
  return [...runtime, ...development].filter((item) => typeof item.version === 'string').slice(0, 2000);
}
function routeOf(file: string): Array<{ route: string; file: string }> {
  if (/^(?:src\/)?app\/page\.[jt]sx?$/.test(file)) return [{ route: '/', file }];
  const match = /^(?:src\/)?app\/(.*?)\/page\.[jt]sx?$/.exec(file);
  if (!match) return [];
  return [{ route: '/' + match[1].split('/').filter((segment) => !segment.startsWith('(')).join('/'), file }];
}
async function packageManagerOf(current: string): Promise<string | null> {
  let detected: string | null = null;
  for (const [file, manager] of LOCKFILES) {
    try {
      if ((await fs.lstat(path.join(current, file))).isFile()) detected = manager;
    } catch { /* no lock file */ }
  }
  return detected;
}
async function gitExecutable(): Promise<string> {
  for (const candidate of GIT_BINARIES) {
    try {
      if ((await fs.stat(candidate)).isFile()) return candidate;
    } catch { /* not installed in this fixed location */ }
  }
  throw new Error('Git was not found in the fixed system install locations.');
}
export async function inspectProject(root: string, relative: string) {
  const current = await projectRoot(root, relative);
  const state: WalkState = { current, files: [], remainingReadBytes: MAX_READ_BYTES };
  await walk(state, current, 0);
  const files = state.files;
  const manifestFile = files.find((f) => f.path === 'package.json');
  let manifest: Manifest = {};
  if (manifestFile && manifestFile.bytes <= 512 * 1024) manifest = JSON.parse(await fs.readFile(realpathInside(current, path.join(current, 'package.json')), 'utf8'));
  const dependencies = dependencyList(manifest);
  const routes = files.flatMap((f) => routeOf(f.path));
  const packageManager = await packageManagerOf(current);
  return {
    name: typeof manifest.name === 'string' ? manifest.name : path.basename(current),
    root: current,
    framework: frameworkFor(dependencies),
    packageManager,
    files,
    routes,
    apiRoutes: [],
    tests: files.filter((f) => /(?:test|spec)\./.test(f.path)).map((f) => ({ file: f.path, bytes: f.bytes })),
    scripts: Object.entries(manifest.scripts ?? {}).filter(([, command]) => typeof command === 'string').map(([name, command]) => ({ name, command })),
    dependencies,
    graph: { nodes: routes.map((r) => ({ id: `route:${r.route}`, domain: 'routes' as const, label: r.route, route: r.route, path: r.file, source: r.file, status: 'present' as const, detail: 'Discovered by bridge project inspection.' })), edges: [], unavailableDomains: ['storage' as const, 'deployment' as const] },
    unavailableDomains: ['storage' as const, 'deployment' as const],
  };
}

function gitEnv(git: string, scratch: string): NodeJS.ProcessEnv {
  const nullDevice = process.platform === 'win32' ? 'NUL' : '/dev/null';
  return {
    PATH: path.dirname(git),
    SystemRoot: process.env.SystemRoot,
    TEMP: scratch,
    TMP: scratch,
    TMPDIR: scratch,
    GIT_TERMINAL_PROMPT: '0',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: nullDevice,
    GIT_LFS_SKIP_SMUDGE: '1',
  };
}
async function runClone(git: string, url: string, target: string, scratch: string): Promise<void> {
  const env = gitEnv(git, scratch);
  const hooksPath = process.platform === 'win32' ? 'NUL' : '/dev/null';
  await new Promise<void>((resolve, reject) => {
    const child = spawn(git, ['-c', 'core.hooksPath=' + hooksPath, '-c', 'protocol.file.allow=never', 'clone', '--depth', '1', '--', url, target], { env, shell: false, windowsHide: true, stdio: 'ignore' });
    const timer = setTimeout(() => { child.kill(); reject(new Error('Clone timed out. The reserved destination is retained for manual inspection.')); }, 120000);
    child.on('error', () => { clearTimeout(timer); reject(new Error('Git clone could not start. The reserved destination is retained.')); });
    child.on('close', (code) => { clearTimeout(timer); if (code === 0) resolve(); else reject(new Error('Clone failed. Check the public repository and network; the reserved destination is retained.')); });
  });
}

/** Exclusive destination creation refuses even an empty existing directory. */
export async function cloneProject(root: string, repository: string, destination: string, enabled: boolean) {
  if (!enabled) throw new Error('Set allowProjectImport=true in the trusted bridge config to permit public clone.');
  const url = publicRepository(repository);
  if (!url) throw new Error('Only canonical public HTTPS github.com repositories can be cloned.');
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(destination)) throw new Error('Choose a new folder name using letters, digits, underscore or hyphen.');
  const resolved = resolveInsideRoot(root, destination);
  if (!resolved.ok || !resolved.absolute) throw new Error('Destination rejected by the bridge path policy.');
  const canonicalRoot = realpathInside(root, root);
  const target = path.join(canonicalRoot, destination);
  // Private scratch directory under the bridge root; never a publicly writable temp location.
  const scratch = await fs.mkdtemp(path.join(canonicalRoot, '.knoux-clone-'));
  try {
    await fs.mkdir(target); // EEXIST is final: never overwrite or adopt someone else's directory.
    const git = await gitExecutable();
    await runClone(git, url, target, scratch);
  } finally {
    await fs.rm(scratch, { recursive: true, force: true });
  }
  return inspectProject(root, destination);
}
