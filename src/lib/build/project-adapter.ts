/**
 * Filesystem-bound project adapter.
 *
 * This reads the actual KNOuX Store checkout that produced the running build.
 * It is not a simulation: every file path, route, script and dependency it
 * reports is read from disk with `node:fs`, and every one of them carries the
 * path it came from.
 *
 * The adapter is read-only by construction. There is no `writeFile`, no
 * `deleteFile` and no arbitrary command execution anywhere in this file, so
 * `capabilities()` reporting `false` is not a policy decision that could later
 * be bypassed — the code to bypass it does not exist. Git reads use `spawn`
 * with a fixed argument array and never a shell string.
 *
 * Server-only. Nothing in this module may be imported by a client component.
 */

import { promises as fs, existsSync, constants, realpathSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { redactSecrets } from '../security/redact';
import {
  type BuildCapability,
  type CapabilityStatus,
  type DatabaseCapabilitySet,
  type DatabaseStatus,
  type EnvironmentName,
  type GitSnapshot,
  type ProjectAdapter,
  type ProjectGraph,
  type ProjectGraphEdge,
  type ProjectGraphNode,
  type ProjectNodeDomain,
  type ProjectSnapshot,
  type SourceFileEntry,
  type VerificationSnapshot,
} from './types';

/**
 * Directories never walked. These are build outputs and caches, not source.
 *
 * `build` is only skipped at the repository root. A directory named `build`
 * inside `src` is real source — `src/components/build`, `src/lib/build` and
 * `src/app/api/build` all exist in this project — so skipping it everywhere
 * would silently drop real modules from the topology.
 */
const ROOT_ONLY_SKIP = new Set(['build', 'dist', 'out', 'coverage']);
// `node_modules` is skipped at every depth: an installed dependency tree is
// never source of this checkout, wherever a nested package or legacy clone
// keeps one. A nested checkout (a directory carrying its own `.git`) is a
// separate project and is skipped in `walk` for the same reason.
const ANY_DEPTH_SKIP = new Set(['node_modules', '.git', '.next', '.vercel', '.traycer', '.turbo', '.cache']);

const MAX_FILE_BYTES = 512 * 1024;
const MAX_FILES = 4000;

/**
 * Extensions whose contents are bytes, not text.
 *
 * A line count describes text. Reading a PNG, a video or an archive to count
 * newlines costs the same I/O as reading its source and produces a number
 * that describes nothing, so binary assets are measured by size only.
 *
 * The rule is a denylist rather than an allowlist on purpose: an allowlist
 * would silently report zero lines for every text file whose extension this
 * module has not heard of — a `Makefile`, a `Dockerfile`, an `.env` example
 * — and that would be a lie about the checkout.
 */
const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.ico', '.bmp', '.tiff',
  '.zip', '.gz', '.tar', '.bz2', '.xz', '.7z', '.rar',
  '.mp4', '.webm', '.mov', '.avi', '.mkv', '.mp3', '.wav', '.ogg', '.flac',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.pdf', '.exe', '.dll', '.so', '.dylib', '.class', '.bin', '.wasm', '.node',
]);

/** The extension of a path, ignoring a stray trailing quote in its name. */
function extensionOf(file: string): string {
  const extension = path.extname(file).toLowerCase();
  return extension.replace(/["']+$/, '');
}

/** How many files may be measured at the same time. */
const MEASURE_CONCURRENCY = 24;

/**
 * Run one worker over a list with a bounded number of workers in flight.
 *
 * The order of the results matches the order of the input, so the snapshot
 * stays identical to a sequential walk; only the waiting changes.
 */
async function mapWithLimit<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let index = 0;
  const runners = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current]);
    }
  });
  await Promise.all(runners);
  return results;
}
const GIT_TIMEOUT_MS = 8000;
const MAX_GIT_BYTES = 400_000;
const MAX_IDENTITY_BYTES = 8 * 1024 * 1024;
// Ignored files, dependencies, generated outputs and external inputs are not attested.
const VERIFICATION_SOURCE_SCOPE = [
  'src', 'tests', 'e2e', 'scripts', 'public', 'config', 'security', 'gateway', 'openapi',
  'package.json', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb',
  'tsconfig*.json', 'next-env.d.ts', 'next.config.*', 'eslint.config.*',
  'playwright.config.*', 'proxy.*',
];

type VerificationIdentity = { head: string | null; dirty: boolean | null; digest: string | null };

function measuredHead(value: string | null): string | null {
  const head = value?.trim() ?? '';
  return /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(head) ? head : null;
}

function isReadableProjectPath(relative: string): boolean {
  const segments = relative.split('/');
  if (segments.some((segment) => !/^[A-Za-z0-9_@().\[\]-]+$/.test(segment) || segment.startsWith('.'))) return false;
  return relative.startsWith('src/') || relative.startsWith('tests/') ||
    (relative.startsWith('docs/') && relative.endsWith('.md')) ||
    (relative.startsWith('references/') && relative.endsWith('.md')) ||
    ['README.md', 'package.json', 'tsconfig.json', 'next.config.ts', 'next.config.mjs', 'AGENTS.md'].includes(relative);
}

/** At most one verification task may be in flight across the whole process. */
let activeVerification: string | null = null;

/** Keep the last few hundred kilobytes of output, which is where failures are. */
function summariseOutput(stdout: string, stderr: string): string {
  const combined = `${stdout}\n${stderr}`.trim();
  if (combined.length <= 1200) return combined || 'No output.';
  return `…${combined.slice(-1200)}`;
}

function detectLockSync(root: string): 'npm' | 'pnpm' | 'yarn' | 'bun' | null {
  if (existsSync(path.join(root, 'pnpm-lock.yaml'))) return 'pnpm';
  if (existsSync(path.join(root, 'yarn.lock'))) return 'yarn';
  if (existsSync(path.join(root, 'bun.lockb'))) return 'bun';
  if (existsSync(path.join(root, 'package-lock.json'))) return 'npm';
  return null;
}

export type AdapterOptions = {
  root: string;
  environment: EnvironmentName;
  label: string;
};

function languageOf(file: string): string {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.ts' || ext === '.tsx') return 'typescript';
  if (ext === '.js' || ext === '.jsx' || ext === '.mjs' || ext === '.cjs') return 'javascript';
  if (ext === '.css') return 'css';
  if (ext === '.json') return 'json';
  if (ext === '.md') return 'markdown';
  if (ext === '.svg') return 'svg';
  if (ext === '.yml' || ext === '.yaml') return 'yaml';
  if (ext === '.mjs' || ext === '.cjs') return 'javascript';
  return 'text';
}

function walk(dir: string, root: string, out: string[], depth = 0): Promise<void> {
  if (depth > 8 || out.length >= MAX_FILES) return Promise.resolve();
  return fs
    .readdir(dir, { withFileTypes: true })
    .then(async (entries) => {
      // A directory that carries its own `.git` is a nested checkout — a
      // separate project that happens to live inside this tree. Walking it
      // would report another repository's files as this workspace's source
      // (and could fill MAX_FILES with an ignored clone, starving the real
      // tree). The root is the workspace itself, so only depth > 0 is skipped.
      if (depth > 0 && entries.some((entry) => entry.name === '.git')) return;
      await Promise.all(
        entries.map(async (entry) => {
          if (entry.name.startsWith('.') && entry.name !== '.env.example' && entry.name !== '.gitignore') return;
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (ANY_DEPTH_SKIP.has(entry.name)) return;
            if (depth === 0 && ROOT_ONLY_SKIP.has(entry.name)) return;
            await walk(full, root, out, depth + 1);
            return;
          }
          if (entry.isFile()) out.push(path.relative(root, full).split(path.sep).join('/'));
        }),
      );
    })
    .catch(() => undefined);
}

/** Turn `src/app/about/page.tsx` into `/about`. */
function routeOf(relative: string): string | null {
  if (/^src\/app\/page\.tsx?$/.test(relative)) return '/';
  const match = /^src\/app\/(.*)\/(page|layout|route)\.tsx?$/.exec(relative);
  if (!match) return null;
  const segments = match[1].split('/').filter(Boolean);
  const cleaned = segments.map((segment) => {
    const group = /^\(.+\)$/.exec(segment);
    if (group) return null;
    if (/^\[\.\.\.(.+)\]$/.test(segment)) return `*`;
    if (/^\[(.+)\]$/.test(segment)) return `[${segment.replace(/[[\]]/g, '')}]`;
    return segment;
  }).filter((segment): segment is string => segment !== null);
  // `cleaned.join('/')` is always a string, so the template literal already
  // yields `/` for the root route; the former `|| '/'` fallback was dead.
  return `/${cleaned.join('/')}`;
}

function roleOf(relative: string): string {
  if (relative.startsWith('src/app/api/')) return 'api-route';
  if (relative.startsWith('src/app/')) return 'app-route';
  if (relative.startsWith('src/components/')) return 'component';
  if (relative.startsWith('src/lib/')) return 'library';
  if (relative.startsWith('src/data/')) return 'registry';
  if (relative.startsWith('tests/')) return 'test';
  if (relative === 'package.json') return 'manifest';
  if (relative.startsWith('references/')) return 'reference';
  if (relative.startsWith('public/')) return 'asset';
  return 'root';
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

const windowsSystemRoot = process.env.SystemRoot || 'C:\\Windows';
const gitExecutable = process.platform === 'win32'
  ? path.join(process.env.ProgramW6432 || process.env.ProgramFiles || 'C:\\Program Files', 'Git', 'cmd', 'git.exe')
  : '/usr/bin/git';

/** Run a git subcommand with a fixed argv and an isolated search path. */
function git(root: string, args: string[], timeout = GIT_TIMEOUT_MS): Promise<string | null> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    try {
      if (!path.isAbsolute(gitExecutable) || (process.platform === 'win32' && !path.isAbsolute(windowsSystemRoot))) {
        finish(null);
        return;
      }
      const child = spawn(gitExecutable, ['-c', 'core.fsmonitor=false', ...args], {
        cwd: root, windowsHide: true, shell: false,
        env: {
          NODE_ENV: 'production',
          ...(process.platform === 'win32' ? { SystemRoot: windowsSystemRoot } : {}),
          PATH: process.platform === 'win32' ? path.join(windowsSystemRoot, 'System32') : '/usr/bin:/bin',
          GIT_OPTIONAL_LOCKS: '0',
        },
      });
      const chunks: Buffer[] = [];
      let bytes = 0;
      let overflow = false;
      const timer = setTimeout(() => {
        child.kill();
        finish(null);
      }, timeout);
      child.stdout.on('data', (chunk: Buffer) => {
        bytes += chunk.length;
        if (bytes > MAX_GIT_BYTES) {
          overflow = true;
          clearTimeout(timer);
          child.kill();
          finish(null);
        } else {
          chunks.push(chunk);
        }
      });
      // Drain errors without returning command text as evidence.
      child.stderr.on('data', () => undefined);
      child.on('error', () => { clearTimeout(timer); finish(null); });
      child.on('close', (code) => {
        clearTimeout(timer);
        finish(code === 0 && !overflow ? Buffer.concat(chunks).toString('utf8') : null);
      });
    } catch {
      finish(null);
    }
  });
}

export class FsProjectAdapter implements ProjectAdapter {
  readonly id = 'knoux-fs-readonly';
  readonly label: string;
  readonly environment: EnvironmentName;
  /**
   * The resolved checkout root.
   *
   * Public because the project snapshot already publishes it verbatim, so
   * keeping it private here would only mean a caller had to re-derive the same
   * value. It is a path, not a credential.
   */
  readonly root: string;

  constructor(options: AdapterOptions) {
    const resolvedRoot = path.resolve(options.root);
    // Windows may supply an 8.3 short path (DAYNIG~1) while fs.realpath
    // returns the long path. Compare canonical roots, never raw aliases.
    try {
      this.root = realpathSync.native(resolvedRoot);
    } catch {
      // An unavailable checkout is reported by the read methods instead.
      this.root = resolvedRoot;
    }
    this.environment = options.environment;
    this.label = options.label;
  }

  /**
   * Every capability is derived from what this process can actually do.
   * Writes are false because no write method exists on this class.
   */
  capabilities(): Record<BuildCapability, CapabilityStatus> {
    const readOnly: CapabilityStatus = 'available';
    return {
      'project.read': readOnly,
      'project.files': readOnly,
      // The adapter exposes no mutation method at all.
      'project.write': 'blocked',
      'project.delete': 'blocked',
      // A verification runner may exist, but it is opt-in and allowlisted.
      'command.allowlisted': process.env.KNOUX_BUILD_ALLOW_VERIFY === '1' ? 'available' : 'blocked',
      'command.arbitrary': 'blocked',
      // This class reads files. It starts no shell of any kind.
      'terminal.interactive': 'blocked',
      'terminal.powershell': 'blocked',
      'runtime.manage': 'blocked',
      'git.read': readOnly,
      'git.write': 'blocked',
      // The site itself is the only runtime that exists here.
      'preview.live': readOnly,
      'preview.inspect': readOnly,
      'database.read': 'unconfigured',
      'database.write': 'blocked',
      'provider.execute': 'unconfigured',
      // Probing a provider needs credentials this adapter does not hold.
      'provider.probe': 'unconfigured',
      'diagnostics.read': process.env.KNOUX_BUILD_ALLOW_VERIFY === '1' ? 'available' : 'blocked',
      'test.run': process.env.KNOUX_BUILD_ALLOW_VERIFY === '1' ? 'available' : 'blocked',
      // Deployment is never triggered from this process.
      'deploy.trigger': 'blocked',
      'deploy.history': 'unconfigured',
      // Metrics are the bridge's measurement, not a filesystem read.
      'metrics.read': 'blocked',
      // No watcher is installed by this adapter.
      'fs.watch': 'blocked',
    };
  }

  blockerFor(capability: BuildCapability): string | null {
    switch (capability) {
      case 'project.write':
      case 'project.delete':
        return 'The Build OS ships a read-only project adapter. No write method exists, so a deployed website cannot modify its own source. A separate authenticated build service is required.';
      case 'command.arbitrary':
        return 'Arbitrary shell execution is never exposed over HTTP. It would be a remote-code-execution hole on the production site.';
      case 'terminal.interactive':
        return 'TERMINAL UNAVAILABLE IN HOSTED MODE. A browser-hosted deployment has no shell. An authenticated KNOuX build bridge is required.';
      case 'runtime.manage':
        return 'Process management needs a host agent. A deployed web server cannot start, stop or supervise processes.';
      case 'git.write':
        return 'The adapter runs read-only git subcommands with a fixed argument list. Writing requires a build service holding credentials.';
      case 'database.read':
        return 'No database connection string is configured on the server.';
      case 'database.write':
        return 'Database writes are blocked in every mode until a connection and an elevated permission path both exist.';
      case 'provider.execute':
        return 'No AI provider credential is configured. See the Provider Center for the exact environment variable required.';
      case 'deploy.trigger':
        return 'Deployment is owned by the release pipeline, not by the website. Triggering it from a page would let any visitor ship code.';
      case 'command.allowlisted':
      case 'test.run':
      case 'diagnostics.read':
        return process.env.KNOUX_BUILD_ALLOW_VERIFY === '1'
          ? null
          : 'Verification execution is disabled on this deployment. Set KNOUX_BUILD_ALLOW_VERIFY=1 on a trusted host to enable the allowlisted runner.';
      default:
        return null;
    }
  }

  database(): DatabaseStatus {
    const capabilities: DatabaseCapabilitySet = {
      schemas: false, tables: false, columns: false,
      relations: false, query: false, write: false, migrations: false,
    };
    const configured = Boolean(process.env.SUPABASE_URL ?? process.env.DATABASE_URL);
    return {
      connected: false,
      adapterId: configured ? 'postgres-unconfigured' : null,
      capabilities,
      blocker: configured
        ? 'A database URL is present but no adapter is implemented, so no schema can be read. Implementing it is required before this reports anything true.'
        : 'No database connection is configured on this deployment.',
      requirement: 'SUPABASE_URL or DATABASE_URL on the server, plus a Postgres adapter that performs read-only introspection.',
    };
  }

  async snapshot(): Promise<ProjectSnapshot> {
    const relative: string[] = [];
    await walk(this.root, this.root, relative);

    const manifest = await readJson<{
      name?: string; scripts?: Record<string, string>;
      dependencies?: Record<string, string>; devDependencies?: Record<string, string>;
    }>(path.join(this.root, 'package.json'), {});

    const files: SourceFileEntry[] = [];
    const routes: { route: string; file: string }[] = [];
    const apiRoutes: { route: string; file: string }[] = [];
    const tests: { file: string; bytes: number }[] = [];

    // Measuring a file is I/O, and the walk measured one file at a time in
    // a serial loop, so a checkout with a few thousand files spent seconds
    // inside the adapter before the shell could show a single fact. The
    // reads are independent, so they run with a bounded number of workers.
    //
    // The graph used to re-read every TypeScript file after this pass had
    // already held its text, doubling the reads on a cold snapshot. The
    // relative import specifiers are captured from this same read instead.
    const importsByFile = new Map<string, string[]>();
    const measured = await mapWithLimit(relative, MEASURE_CONCURRENCY, async (file) => {
      const role = roleOf(file);
      if (role === 'reference') return null;
      let bytes = 0;
      try {
        bytes = (await fs.stat(path.join(this.root, file))).size;
      } catch {
        return null;
      }
      let lines = 0;
      if (bytes < MAX_FILE_BYTES && !BINARY_EXTENSIONS.has(extensionOf(file))) {
        try {
          const text = (await fs.readFile(path.join(this.root, file))).toString('utf8');
          lines = text.length === 0 ? 0 : text.split('\n').length;
          const language = languageOf(file);
          if (language === 'typescript' || language === 'javascript') {
            const specifiers: string[] = [];
            for (const match of text.matchAll(/from\s+'(\.[^']+)'/g)) specifiers.push(match[1]);
            if (specifiers.length > 0) importsByFile.set(file, specifiers);
          }
        } catch {
          lines = 0;
        }
      }
      return { file, role, bytes, lines };
    });

    for (const entry of measured) {
      if (!entry) continue;
      const { file, role, bytes, lines } = entry;
      files.push({ path: file, language: languageOf(file), bytes, lines, role });
      if (role === 'app-route' && /(?:^|\/)page\.tsx?$/.test(file)) {
        const route = routeOf(file);
        if (route) routes.push({ route, file });
      }
      if (role === 'api-route') {
        const route = routeOf(file);
        if (route) apiRoutes.push({ route, file });
      }
      if (role === 'test') tests.push({ file, bytes });
    }

    const dependencies = [
      ...Object.entries(manifest.dependencies ?? {}).map(([name, version]) => ({ name, version, dev: false })),
      ...Object.entries(manifest.devDependencies ?? {}).map(([name, version]) => ({ name, version, dev: true })),
    ].sort((a, b) => a.name.localeCompare(b.name));

    const graph = await this.buildGraph(relative, routes, apiRoutes, dependencies, tests, files, importsByFile);

    return {
      name: manifest.name ?? path.basename(this.root),
      root: this.root,
      framework: dependencies.some((d) => d.name === 'next') ? `next@${dependencies.find((d) => d.name === 'next')?.version ?? '?'}` : null,
      packageManager: this.detectPackageManager(),
      scripts: Object.entries(manifest.scripts ?? {}).map(([name, command]) => ({ name, command })),
      dependencies,
      files: files.sort((a, b) => a.path.localeCompare(b.path)),
      routes: routes.sort((a, b) => a.route.localeCompare(b.route)),
      apiRoutes: apiRoutes.sort((a, b) => a.route.localeCompare(b.route)),
      tests: tests.sort((a, b) => a.file.localeCompare(b.file)),
      graph,
      unavailableDomains: graph.unavailableDomains,
    };
  }

  /**
   * The package manager that owns this checkout.
   *
   * This used to be a second, asynchronous copy of `detectLockSync` — the same
   * four probes, expressed with `fs.access`, reached from a different method.
   * Two copies of one probe is one too many, and the async one is the copy
   * that made Turbopack trace the entire project into the server output: the
   * path is built from a constructor argument, so static analysis cannot bound
   * it and conservatively includes everything.
   *
   * There is now one implementation, and it is synchronous. The check runs
   * once per snapshot over four `existsSync` calls, so there was never a reason
   * for it to be async, and the synchronous form is the shape the bundler can
   * reason about. This removes the warning at its cause rather than silencing
   * it.
   */
  private detectPackageManager(): string | null {
    return detectLockSync(this.root);
  }

  /** The Cortex graph. Every node cites the file it was derived from. */
  private async buildGraph(
    relative: string[],
    routes: { route: string; file: string }[],
    apiRoutes: { route: string; file: string }[],
    dependencies: { name: string; version: string; dev: boolean }[],
    tests: { file: string; bytes: number }[],
    files: SourceFileEntry[],
    importsByFile: Map<string, string[]>,
  ): Promise<ProjectGraph> {
    const nodes: ProjectGraphNode[] = [];
    const edges: ProjectGraphEdge[] = [];
    const unavailable: ProjectNodeDomain[] = [];

    for (const entry of routes) {
      const id = `route:${entry.route}`;
      nodes.push({
        id, domain: 'routes', label: entry.route, source: entry.file,
        path: entry.file, route: entry.route, status: 'present',
        detail: `App Router page discovered at ${entry.file}.`,
      });
    }
    for (const entry of apiRoutes) {
      const id = `api:${entry.route}`;
      nodes.push({
        id, domain: 'api', label: entry.route, source: entry.file,
        path: entry.file, route: entry.route, status: 'present',
        detail: `Route handler discovered at ${entry.file}.`,
      });
    }
    for (const dependency of dependencies) {
      const id = `dep:${dependency.name}`;
      nodes.push({
        id, domain: 'dependencies', label: `${dependency.name}@${dependency.version}`,
        source: 'package.json', path: 'package.json', route: null, status: 'present',
        detail: dependency.dev ? 'Declared as a development dependency.' : 'Declared as a runtime dependency.',
      });
    }
    for (const entry of tests) {
      const id = `test:${entry.file}`;
      nodes.push({
        id, domain: 'tests', label: entry.file, source: entry.file,
        path: entry.file, route: null, status: 'present',
        detail: `Test file, ${entry.bytes} bytes.`,
      });
    }
    for (const file of files) {
      if (file.role !== 'component' && file.role !== 'library') continue;
      const id = `mod:${file.path}`;
      nodes.push({
        id, domain: 'ui', label: path.basename(file.path), source: file.path,
        path: file.path, route: null, status: 'present',
        detail: file.role === 'component' ? 'React component.' : 'Library module.',
      });
    }

    // Real import edges, captured from the same read as the line count. No
    // file is opened a second time, and the order (files, then match order)
    // is identical to the previous re-read pass.
    const aliasRoot = path.join(this.root, 'src');
    const importEdges: ProjectGraphEdge[] = [];
    for (const file of files) {
      if (file.language !== 'typescript' && file.language !== 'javascript') continue;
      if (file.bytes > MAX_FILE_BYTES) continue;
      const specifiers = importsByFile.get(file.path);
      if (!specifiers) continue;
      const from = `mod:${file.path}`;
      for (const specifier of specifiers) {
        const target = path
          .relative(this.root, path.resolve(path.dirname(path.join(aliasRoot, file.path)), specifier))
          .split(path.sep)
          .join('/');
        const resolved = [target, `${target}.ts`, `${target}.tsx`, `${target}/index.ts`, `${target}/index.tsx`]
          .find((candidate) => candidate.startsWith('src/'));
        if (!resolved) continue;
        importEdges.push({
          from, to: `mod:${resolved}`, kind: 'imports',
          evidence: `${file.path} imports "${specifier}"`,
        });
      }
    }
    for (const found of importEdges) edges.push(found);

    // Auth topology reports implementation presence only; runtime provider health is resolved by the auth capability probe.
    const hasAuth = relative.some((file) => file.startsWith('src/lib/auth/'));
    const hasSupabaseAuth = relative.some((file) => file.startsWith('src/lib/supabase/'));
    nodes.push({
      id: 'domain:auth', domain: 'auth', label: 'Auth', source: 'src/lib/auth/',
      path: 'src/lib/auth/', route: null, status: hasAuth ? 'present' : 'absent',
      detail: hasAuth && hasSupabaseAuth
        ? 'Supabase Auth SSR integration is present. Runtime provider availability is verified separately from the repository topology.'
        : hasAuth
          ? 'Auth contracts exist, but no Supabase SSR integration was discovered.'
          : 'No auth module present.',
    });
    nodes.push({
      id: 'domain:data', domain: 'data', label: 'Data', source: 'src/data/',
      path: 'src/data/', route: null, status: 'present',
      detail: 'Typed registries. Static records, not a connected database.',
    });
    nodes.push({
      id: 'domain:ai', domain: 'ai', label: 'AI', source: 'src/lib/build/providers/',
      path: 'src/lib/build/providers/', route: null, status: 'present',
      detail: 'Provider contracts. Execution requires a server credential.',
    });
    nodes.push({
      id: 'domain:storage', domain: 'storage', label: 'Storage', source: null,
      path: null, route: null, status: 'unavailable',
      detail: 'No object storage is bound to this deployment.',
    });
    nodes.push({
      id: 'domain:deployment', domain: 'deployment', label: 'Deployment', source: 'vercel',
      path: null, route: null, status: 'present',
      detail: 'Deployed as a Next.js application. Release is owned by the pipeline, not the page.',
    });

    for (const domain of ['storage'] as ProjectNodeDomain[]) {
      if (nodes.some((node) => node.domain === domain && node.status === 'unavailable')) unavailable.push(domain);
    }

    return { nodes, edges, unavailableDomains: unavailable };
  }

  async readFile(relative: string): Promise<{ content: string; language: string; bytes: number; lines: number } | null> {
    // Only repository source and documentation are inspectable; a guessed
    // path must never turn this into an env-file reader.
    const requested = relative.replace(/\\/g, '/');
    if (!isReadableProjectPath(requested)) return null;

    try {
      // Walk only the named directories. The request selects an existing
      // directory entry by equality; it never supplies bytes to path.join.
      // This costs one readdir per segment rather than a project-wide scan.
      let resolved = this.root;
      const segments = requested.split('/');
      for (const [index, segment] of segments.entries()) {
        const entries = await fs.readdir(resolved, { withFileTypes: true });
        const entry = entries.find((item) => item.name === segment);
        if (!entry || entry.isSymbolicLink()) return null;
        if (index < segments.length - 1 && !entry.isDirectory()) return null;
        if (index === segments.length - 1 && !entry.isFile()) return null;
        resolved = path.join(resolved, entry.name);
      }

      // The directory walk rejects symlinks at every segment. Realpath and
      // the second allowlist check remain as defence if a directory entry
      // changes during the walk. Read only the canonical path that passed.
      const actual = await fs.realpath(resolved);
      if (!this.isInsideRoot(actual)) return null;
      // A link can remain inside the checkout while crossing the source
      // allowlist (for example src/alias.ts -> ../../.env).
      const actualRelative = path.relative(this.root, actual).split(path.sep).join('/');
      if (!isReadableProjectPath(actualRelative)) return null;

      // A file descriptor binds the size check and read to the same inode.
      // O_NOFOLLOW also refuses a final-component symlink swapped in after
      // realpath. On platforms without that flag, the descriptor still avoids
      // the stat-then-read race.
      const handle = await fs.open(actual, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
      try {
        const stat = await handle.stat();
        if (!stat.isFile() || stat.size > MAX_FILE_BYTES) return null;
        const content = await handle.readFile('utf8');
        return {
          content,
          language: languageOf(requested),
          bytes: stat.size,
          lines: content.length === 0 ? 0 : content.split('\n').length,
        };
      } finally {
        await handle.close();
      }
    } catch {
      return null;
    }
  }

  /**
   * Whether an absolute path is the root or lies inside it.
   *
   * Named and used for both the pre-symlink and post-symlink checks so the
   * rule is stated once. The trailing separator matters: without it
   * `D:\app-evil` would satisfy a `startsWith('D:\app')` test.
   */
  private isInsideRoot(candidate: string): boolean {
    const prefix = this.root.endsWith(path.sep) ? this.root : `${this.root}${path.sep}`;
    return candidate === this.root || candidate.startsWith(prefix);
  }

  async gitSnapshot(): Promise<GitSnapshot> {
    const [branch, head, upstream, status, log, mainSha] = await Promise.all([
      git(this.root, ['rev-parse', '--abbrev-ref', 'HEAD']),
      git(this.root, ['rev-parse', 'HEAD']),
      git(this.root, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']),
      git(this.root, ['status', '--porcelain=v1']),
      git(this.root, ['log', '-8', '--pretty=format:%H%x1f%s%x1f%an%x1f%aI']),
      git(this.root, ['rev-parse', 'origin/main']),
    ]);

    const headSha = measuredHead(head);
    if (headSha === null || status === null) {
      return {
        // Consumers gate clean claims on availability. Partial Git reads cannot
        // establish a clean checkout, even when rev-parse succeeded.
        available: false, branch: branch?.trim() ?? null, headSha,
        originMainSha: measuredHead(mainSha), dirty: null,
        ahead: null, behind: null, files: [], commits: [],
        blocker: headSha === null
          ? 'Git HEAD could not be measured. Checkout identity and cleanliness are unknown.'
          : 'Git working-tree status could not be measured. Cleanliness is unknown.',
      };
    }

    const files: GitSnapshot['files'] = [];
    if (status) {
      for (const line of status.split('\n')) {
        if (line.length < 4) continue;
        const code = line.slice(0, 2);
        const file = line.slice(3).trim();
        if (!file) continue;
        files.push({
          path: file,
          state: code === '??' ? 'untracked' : code[0] !== ' ' ? 'staged' : 'unstaged',
        });
      }
    }

    let ahead: number | null = null;
    let behind: number | null = null;
    if (upstream) {
      const counts = await git(this.root, ['rev-list', '--left-right', '--count', `${upstream.trim()}...HEAD`]);
      if (counts) {
        const [behindRaw, aheadRaw] = counts.trim().split(/\s+/);
        ahead = Number(aheadRaw);
        behind = Number(behindRaw);
      }
    }

    const commits: GitSnapshot['commits'] = [];
    if (log) {
      for (const line of log.split('\n')) {
        const [sha, subject, author, at] = line.split('\x1f');
        if (!sha) continue;
        commits.push({ sha, subject: subject ?? '', author: author ?? '', at: at ?? '' });
      }
    }

    return {
      available: true,
      branch: branch?.trim() ?? null,
      headSha,
      originMainSha: measuredHead(mainSha),
      dirty: status.length > 0,
      ahead,
      behind,
      files,
      commits,
      blocker: null,
    };
  }

  /** Internal only: never return diffs, source bytes or their digest to callers. */
  private async verificationIdentity(): Promise<VerificationIdentity> {
    const [rawHead, status] = await Promise.all([
      git(this.root, ['rev-parse', 'HEAD']),
      git(this.root, ['status', '--porcelain=v1', '-z']),
    ]);
    const head = measuredHead(rawHead);
    const unknown: VerificationIdentity = { head, dirty: status === null ? null : status.length > 0, digest: null };
    if (head === null || status === null) return unknown;

    // HEAD alone misses WIP; status alone misses further edits to dirty files.
    // Disable external diff/textconv programs and fail closed on output bounds.
    const [diff, untracked] = await Promise.all([
      git(this.root, ['diff', '--no-ext-diff', '--no-textconv', '--binary', head, '--', '.']),
      git(this.root, ['ls-files', '--others', '--exclude-standard', '-z', '--', ...VERIFICATION_SOURCE_SCOPE]),
    ]);
    if (diff === null || untracked === null || (untracked !== '' && !untracked.endsWith('\0'))) return unknown;
    const files = untracked.split('\0').filter(Boolean).sort((a, b) => a.localeCompare(b));
    if (files.length > MAX_FILES) return unknown;
    const hash = createHash('sha256').update(JSON.stringify([head, status, diff, files]));
    let totalBytes = 0;
    try {
      for (const file of files) {
        const candidate = path.resolve(this.root, file);
        if (!this.isInsideRoot(candidate)) return unknown;
        const actual = await fs.realpath(candidate);
        // Refuse symlinks/junction aliases rather than fingerprint their targets.
        if (actual !== candidate) return unknown;
        const handle = await fs.open(actual, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
        try {
          const stat = await handle.stat();
          totalBytes += stat.size;
          if (!stat.isFile() || stat.size > MAX_FILE_BYTES || totalBytes > MAX_IDENTITY_BYTES) return unknown;
          const buffer = Buffer.alloc(stat.size + 1);
          let read = 0;
          while (read < buffer.length) {
            const { bytesRead } = await handle.read(buffer, read, buffer.length - read, null);
            if (bytesRead === 0) break;
            read += bytesRead;
          }
          const after = await handle.stat();
          if (read !== stat.size || after.size !== stat.size || after.mtimeMs !== stat.mtimeMs || after.ctimeMs !== stat.ctimeMs) return unknown;
          hash.update(JSON.stringify([file, read])).update(buffer.subarray(0, read));
        } finally {
          await handle.close();
        }
      }
    } catch {
      return unknown;
    }
    // Bracket the non-atomic filesystem reads; a moving HEAD/status is unknown.
    const [endHead, endStatus] = await Promise.all([
      git(this.root, ['rev-parse', 'HEAD']),
      git(this.root, ['status', '--porcelain=v1', '-z']),
    ]);
    if (measuredHead(endHead) !== head || endStatus !== status) return unknown;
    return { head, dirty: status.length > 0, digest: hash.digest('hex') };
  }

  /**
   * Runs one task from a fixed allowlist, mapped to the project's own package
   * script. The argument vector is assembled here and nowhere else, so a
   * request can select a task but can never contribute an argument, a binary
   * or a shell string.
   *
   * One task runs at a time. Without that, an unauthenticated caller could
   * start unbounded parallel builds and take the deployment down, which would
   * make a safe command into a denial-of-service vector.
   */
  async runVerification(task: string): Promise<VerificationSnapshot> {
    const allowlist: Record<string, string> = {
      lint: 'lint',
      typecheck: 'typecheck',
      test: 'test',
      build: 'build',
    };
    const script = allowlist[task];
    if (!script) {
      throw new Error(`Verification task "${task}" is not on the allowlist.`);
    }
    if (process.env.KNOUX_BUILD_ALLOW_VERIFY !== '1') {
      throw new Error(
        'Verification execution is disabled on this deployment. Set KNOUX_BUILD_ALLOW_VERIFY=1 on a trusted host.',
      );
    }
    if (activeVerification) {
      throw new Error(
        `A verification run is already in progress (${activeVerification}). Wait for it to finish.`,
      );
    }

    const packageManager = this.detectPackageManager() ?? 'npm';
    // `run <script>` is the shared invocation for npm, pnpm, yarn and bun; the
    // former ternary returned the same vector from both branches.
    const args = ['run', script];
    const started = Date.now();
    activeVerification = script;
    try {
      const before = await this.verificationIdentity();
      const result = before.digest === null ? null : await this.spawnCapture(args, script, 300_000);
      const after = result === null ? null : await this.verificationIdentity();
      const unavailable = before.digest === null || after?.digest == null;
      const changed = !unavailable && before.digest !== after?.digest;
      return {
        checks: [
          {
            id: task,
            label: script,
            command: `${packageManager} ${args.join(' ')}`,
            exitCode: result?.code ?? null,
            status: unavailable || changed ? 'blocked' : result?.code === 0 ? 'pass' : 'fail',
            evidence: unavailable
              ? `Source identity unavailable or exceeded measurement bounds; no PASS can be established.${result === null ? ' Task not started.' : ''}`
              : changed
                ? 'Source identity changed during verification (HEAD, status, tracked content or scoped untracked source); command output cannot establish PASS for the current source.'
                : `Source identity matched at bounded pre/post measurements: HEAD, repository status, tracked diff and scoped untracked source. Working tree ${before.dirty ? 'dirty (WIP)' : 'clean'}. Edit-and-revert between measurements is not detected; ignored files and external inputs are not attested.\n${summariseOutput(redactSecrets(result?.stdout ?? ''), redactSecrets(result?.stderr ?? ''))}`,
            ranAt: result === null ? null : new Date().toISOString(),
            durationMs: Date.now() - started,
          },
        ],
        // A check belongs to the starting checkout, never the HEAD seen after it.
        headSha: before.head,
        sourceState: unavailable || changed ? 'unknown' : before.dirty ? 'wip' : 'clean',
        capturedAt: new Date().toISOString(),
      };
    } finally {
      activeVerification = null;
    }
  }

  private spawnCapture(
    args: string[],
    label: string,
    timeout: number,
  ): Promise<{ code: number; stdout: string; stderr: string }> {
    return new Promise((resolve) => {
      const npmCli = path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
      const useNode = process.platform === 'win32' && this.packageManagerName() === 'npm' && existsSync(npmCli);
      const child = spawn(useNode ? process.execPath : this.packageManagerBin(), useNode ? [npmCli, ...args] : args, {
        cwd: this.root,
        windowsHide: true,
        shell: false,
        env: { ...process.env, CI: '1', NEXT_TELEMETRY_DISABLED: '1' },
      });
      let stdout = '';
      let stderr = '';
      const timer = setTimeout(() => child.kill(), timeout);
      child.stdout.on('data', (chunk: Buffer) => { if (stdout.length < 200_000) stdout += chunk.toString(); });
      child.stderr.on('data', (chunk: Buffer) => { if (stderr.length < 200_000) stderr += chunk.toString(); });
      child.on('error', (error) => {
        clearTimeout(timer);
        resolve({ code: -1, stdout, stderr: `${label}: ${error.message}` });
      });
      child.on('close', (code) => {
        clearTimeout(timer);
        resolve({ code: code ?? -1, stdout, stderr });
      });
    });
  }

  private packageManagerBin(): string {
    return process.platform === 'win32' ? `${this.packageManagerName()}.cmd` : this.packageManagerName();
  }

  private packageManagerName(): string {
    const lock = detectLockSync(this.root);
    return lock ?? 'npm';
  }
}
