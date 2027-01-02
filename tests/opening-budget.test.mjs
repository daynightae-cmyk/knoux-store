import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'path';
import { root } from './helpers.mjs';
import { loadTypeScript } from './load.mjs';

/**
 * The opening budget.
 *
 * Build is the route a visitor opens most often, and it is the route that
 * used to hang: the browser downloaded every catalogue the institution
 * publishes -- products, labs, WordPress entities, services, growth channels,
 * solutions -- before it could present a frame.
 *
 * The catalogues are real records and they stay real. What changed is where
 * they are read: a server that already has them, or a chunk that is fetched
 * when a visitor asks for something that needs them. A page that lists four
 * product names does not need the product registry to do it.
 *
 * These are contracts on the sources, because a contract that only exists in
 * a measurement is gone the next time somebody adds an import. The rules:
 *
 *   1. the shell that is mounted on every Build route does not import the
 *      software registry;
 *   2. the workspace provider does not import the intent compiler, because
 *      the compiler reads every registry;
 *   3. the footer reads the channel index, not the channel catalogue;
 *   4. the Sentinel reads its registry from a prop, not from the catalogues;
 *   5. the index and the catalogue agree, so a link and a page can never
 *      describe two different channels.
 */

const read = (file) => readFileSync(join(root, file), 'utf8');

const shell = read('src/components/build/dev/DevWorkspaceShell.tsx');
const workspace = read('src/components/build/workspace/KnouxBuildWorkspace.tsx');
const entry = read('src/components/build/dev/BuildEntry.tsx');
const gate = read('src/components/build/dev/BuildEntryGate.tsx');
const home = read('src/components/build/dev/DevWorkspaceHome.tsx');
/* R3: the fixed 56px header and the registry count moved to R3Shell. */
const shellR3 = read('src/components/build/r3/R3Shell.tsx');
const facts = read('src/components/build/dev/workspace-facts.ts');
const footer = read('src/components/SiteFooter.tsx');
const requestForm = read('src/components/RequestForm.tsx');
const sentinelView = read('src/components/identity/KnouxSentinel.tsx');
const sentinelCapability = read('src/components/identity/sentinel-capability.ts');
const sentinelRegistry = read('src/components/identity/sentinel-registry.ts');
const forgeSentinel = read('src/components/awakening/ForgeSentinel.tsx');
const launcher = read('src/components/awakening/AwakeningLauncher.tsx');
const growth = read('src/data/growth.ts');
const growthIndex = read('src/data/growth-index.ts');

/** The imports a source makes at module level, as the specifiers it names. */
const staticImports = (source) =>
  [...source.matchAll(/^import\s+(?:type\s+)?[\s\S]*?from\s+'([^']+)';/gm)].map((match) => match[1]);

/**
 * The catalogues the institution publishes. Each one is tens of kilobytes of
 * published prose and each one is read on the server.
 */
const CATALOGUES = [
  '@/data/software',
  '@/data/growth',
  '@/data/solutions',
  '@/data/services',
  '@/data/wordpress',
  '@/data/composer-rules',
  '@/lib/awakening/products',
];

/**
 * Value imports only.
 *
 * `import type { X } from '…'` is erased by the compiler: it costs nothing at
 * runtime and it puts nothing in the browser's graph. `import { type X } from
 * '…'` does import the module, because the module may have side effects, so
 * only the leading `type` keyword is treated as free.
 */
const valueImports = (source) => [
  ...new Set(
    [
      ...source.matchAll(/^import\s+(?!type\s)[^;]*?from\s+'([^']+)';/gm),
      ...source.matchAll(/^export\s+(?!type\s)[^;]*?from\s+'([^']+)';/gm),
    ].map((match) => match[1]),
  ),
];

/** Resolves a source specifier to a file on disk, or null if it is external. */
const resolveSpecifier = (specifier, fromFile) => {
  if (!specifier.startsWith('@/') && !specifier.startsWith('.')) return null;
  const base = specifier.startsWith('@/')
    ? join(root, 'src', specifier.slice(2))
    : resolve(dirname(fromFile), specifier);
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, 'index.ts'),
    join(base, 'index.tsx'),
  ]) {
    if (existsSync(candidate) && !existsSync(join(candidate, 'package.json'))) return candidate;
  }
  return null;
};

/**
 * Walks the module graph a browser would download, following value imports
 * only, and returns the first catalogue it reaches.
 *
 * This is the contract that matters for the opening: a client component that
 * reaches a catalogue by any static value import puts that catalogue in the
 * first paint, whether the import is one line away or six.
 */
const firstCatalogueIn = (entryFile) => {
  const seen = new Set();
  const queue = [join(root, entryFile)];
  while (queue.length > 0) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    let source;
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    for (const specifier of valueImports(source)) {
      if (CATALOGUES.includes(specifier)) {
        return `${specifier} (from ${file.slice(root.length + 1)})`;
      }
      const target = resolveSpecifier(specifier, file);
      if (target) queue.push(target);
    }
  }
  return null;
};

test('the Build shell does not import the software registry', () => {
  assert.doesNotMatch(shell, /@\/data\/software/);
  assert.doesNotMatch(facts, /@\/data\/software/);
  // The facts it needs are handed down from the server instead.
  assert.match(shell, /projects\?: readonly ShellProjectLink\[\]/);
  assert.match(shell, /registryCount\?: number/);
});

test('the Build landing reads the registry count from the server', () => {
  assert.match(read('src/app/build/page.tsx'), /softwareProducts\.length/);
  // Task 1.2 (owner doc, 2027-01-02): the rail lists every registry product —
  // the old `slice(0, 4)` hid three real entries behind an arbitrary cap.
  const layout = read('src/app/build/layout.tsx');
  assert.match(layout, /softwareProducts\.map\(\(product\) => \(\{ id: product\.id, slug: product\.slug, name: product\.name \}\)\)/);
  assert.doesNotMatch(layout, /softwareProducts\.slice\(0, 4\)/);
  assert.match(entry, /registryCount/);
  assert.match(home, /registryCount/);
  // R3: the header that renders the registry count is R3Shell.
  assert.match(shellR3, /registryCount\?: number/);
  assert.match(shellR3, /facts\.registryCount/);
  // And it never claims a count it did not measure (workspaceFacts returns
  // options.registryCount ?? null; R3Shell renders UNREAD for a null).
  assert.match(facts, /registryCount: options\.registryCount \?\? null/);
});

test('the workspace does not import the intent compiler', () => {
  // The compiler reads every registry, so a static import here puts the
  // institution's catalogue in the opening of every Build route.
  assert.doesNotMatch(staticImports(workspace).join('\n'), /@\/lib\/build\/intent$/m);
  assert.doesNotMatch(staticImports(home).join('\n'), /@\/lib\/build\/intent$/m);
  assert.doesNotMatch(staticImports(gate).join('\n'), /@\/lib\/build\/intent$/m);
  // It is fetched when a request is actually made.
  assert.match(workspace, /await import\('@\/lib\/build\/intent'\)/);
  assert.match(home, /await import\('@\/lib\/build\/intent'\)/);
  assert.match(gate, /await import\('@\/lib\/build\/intent'\)/);
});

test('the intent summary is readable without the compiler behind it', () => {
  const summary = read('src/lib/build/intent-summary.ts');
  assert.doesNotMatch(summary, /@\/data\//);
  assert.doesNotMatch(summary, /@\/lib\/build\/intent'/);
  // The compiler re-exports it, so both readers agree by construction.
  assert.match(read('src/lib/build/intent.ts'), /export \{ summariseIntent \} from '\.\/intent-summary'/);
});

test('the footer reads the channel index, not the channel catalogue', () => {
  assert.doesNotMatch(staticImports(footer).join('\n'), /@\/data\/growth$/m);
  assert.doesNotMatch(staticImports(requestForm).join('\n'), /@\/data\/growth$/m);
  assert.match(footer, /@\/data\/growth-index/);
});

test('the channel index and the channel catalogue are one source of truth', async () => {
  const index = await loadTypeScript('../src/data/growth-index.ts');
  const catalogue = await loadTypeScript('../src/data/growth.ts');
  assert.equal(index.growthChannelIndex.length, catalogue.growthChannelsDetail.length);
  for (const entry of index.growthChannelIndex) {
    const detail = catalogue.growthChannelsDetail.find((channel) => channel.slug === entry.slug);
    assert.ok(detail, `the catalogue publishes ${entry.slug}`);
    assert.equal(detail.id, entry.id);
    assert.equal(detail.code, entry.code);
    assert.equal(detail.name, entry.name);
    assert.equal(detail.shortName, entry.shortName);
    assert.equal(detail.index, entry.index);
  }
  // The catalogue is built from the index rather than repeating it.
  assert.match(growth, /growthChannelsDetail: readonly GrowthChannel\[\] = growthChannelIndex\.map/);
  assert.doesNotMatch(growthIndex, /statement:/);
});

test('the Sentinel draws from a registry it is handed, not from the catalogues', () => {
  assert.doesNotMatch(sentinelCapability, /@\/data\/software/);
  assert.doesNotMatch(sentinelView, /sentinelRegistry\(\)/);
  assert.doesNotMatch(forgeSentinel, /sentinelRegistry\(\)/);
  assert.match(sentinelView, /registry: RegistryRead/);
  assert.match(forgeSentinel, /registry: RegistryRead/);
  assert.match(launcher, /registry\?: RegistryRead/);
  // The registry is read on the server and handed down.
  assert.match(sentinelRegistry, /@\/data\/software/);
  assert.match(read('src/app/layout.tsx'), /sentinelRegistry\(\)/);
});

test('the home page reaches no catalogue in the browser graph', () => {
  // The home route is prefetched by every Build route, so whatever the home
  // page's browser graph holds is part of the opening of the whole site.
  const reached = firstCatalogueIn('src/components/HomeExperience.tsx');
  assert.equal(reached, null, `the home graph reaches ${reached}`);
});

test('the shell that is on every route reaches no catalogue', () => {
  // The header and the footer are client components mounted on every public
  // route. A catalogue reachable from either one is a catalogue every visitor
  // downloads before they can read the page they opened.
  for (const file of [
    'src/components/SiteHeader.tsx',
    'src/components/SiteFooter.tsx',
    'src/components/blocks/index.tsx',
  ]) {
    const reached = firstCatalogueIn(file);
    assert.equal(reached, null, `${file} reaches ${reached}`);
  }
  // The navigation the shell draws is literals, not registries.
  const navigation = read('src/data/navigation.ts');
  assert.doesNotMatch(navigation, /@\/data\/services/);
  assert.doesNotMatch(navigation, /@\/data\/signal/);
  assert.doesNotMatch(navigation, /@\/data\/growth/);
  // The subrails and the breadcrumbs do read the registries, on the server.
  const index = read('src/data/navigation-index.ts');
  assert.match(index, /@\/data\/services/);
  assert.match(read('src/components/DivisionShell.tsx'), /@\/data\/navigation-index/);
});

test('the footer never prefetches and the header follows the declared policy', () => {
  // The footer is an index of the whole institution. Prefetching it would make
  // every page download every registry and every 3D graph before it is read.
  const footer = read('src/components/SiteFooter.tsx');
  const footerLinks = [...footer.matchAll(/<Link\b[^>]*>/g)].map((match) => match[0]);
  assert.ok(footerLinks.length > 0, 'the footer has links');
  for (const link of footerLinks) {
    assert.match(link, /prefetch=\{false\}/, `every footer link opts out: ${link}`);
  }

  // The header applies the policy rather than deciding route by route.
  const header = read('src/components/SiteHeader.tsx');
  assert.match(header, /prefetch=\{mayPrefetch\(item\.href\)\}/);
  const policy = read('src/data/prefetch.ts');
  assert.match(policy, /export function mayPrefetch/);
  // And the policy is not empty: the heavy routes are named with reasons.
  assert.match(policy, /\/signal/);
  assert.match(policy, /\/products/);
  assert.match(policy, /because:/);
});

test('the home page is handed its registries by the server', () => {
  const page = read('src/app/page.tsx');
  assert.match(page, /softwareFieldProducts\(\)/);
  assert.match(page, /missionSolutions\(\)/);
  assert.match(page, /awakeningStageProducts\(\)/);
  assert.match(page, /sentinelRegistry\(\)/);
  // And the client component asks for them instead of reading them.
  const homeExperience = read('src/components/HomeExperience.tsx');
  assert.doesNotMatch(homeExperience, /@\/data\/software['"]/);
  assert.doesNotMatch(homeExperience, /@\/data\/solutions['"]/);
  assert.doesNotMatch(homeExperience, /@\/lib\/awakening\/products['"]/);
  assert.match(homeExperience, /systems: readonly SoftwareFieldProduct\[\]/);
  assert.match(homeExperience, /missions: readonly MissionSolution\[\]/);
  assert.match(homeExperience, /awakening: readonly AwakeningStageProduct\[\]/);
});

test('each spatial surface reads only the registry it draws', () => {
  // The five surfaces used to live in one module, so every route that wanted
  // one of them downloaded all four registries.
  assert.equal(existsSync(join(root, 'src/components/SpatialExperiences.tsx')), false);
  const surfaces = {
    'src/components/spatial/DivisionGalaxy.tsx': ['@/lib/entities'],
    'src/components/spatial/MissionPath.tsx': [],
    'src/components/spatial/ProjectRail.tsx': ['@/data/software'],
    'src/components/spatial/SignalField.tsx': ['@/data/growth'],
    'src/components/spatial/SystemBlueprint.tsx': ['@/data/services'],
    'src/components/spatial/MaterialLab.tsx': [],
  };
  for (const [file, allowed] of Object.entries(surfaces)) {
    const imports = valueImports(read(file));
    for (const specifier of imports) {
      if (CATALOGUES.includes(specifier)) {
        assert.ok(allowed.includes(specifier), `${file} may read ${allowed.join(', ')}, not ${specifier}`);
      }
    }
  }
  // The home route only draws the two surfaces that need no catalogue.
  assert.match(read('src/components/HomeExperience.tsx'), /@\/components\/spatial\/DivisionGalaxy/);
  assert.match(read('src/components/HomeExperience.tsx'), /@\/components\/spatial\/MissionPath/);
  assert.doesNotMatch(read('src/components/HomeExperience.tsx'), /@\/components\/spatial\/ProjectRail/);
});

test('the three archives are three modules, not one', () => {
  // They used to share a module, so the solutions list dragged the software
  // registry and the work archive dragged the solutions registry.
  assert.equal(existsSync(join(root, 'src/components/SpecialistArchives.tsx')), false);
  for (const file of [
    'src/components/archives/CaseFileArchive.tsx',
    'src/components/archives/EngineeringCaseFiles.tsx',
    'src/components/archives/SolutionMissionRows.tsx',
  ]) {
    assert.ok(existsSync(join(root, file)), `${file} exists`);
  }
  // The mission rows take their missions as a prop: no solutions catalogue.
  const rows = read('src/components/archives/SolutionMissionRows.tsx');
  assert.doesNotMatch(rows, /@\/data\/solutions['"]/);
  assert.match(rows, /missions: readonly MissionSolution\[\]/);
  assert.match(read('src/app/solutions/page.tsx'), /missionSolutions\(\)/);
  // The two software archives read the registry, because it is their content.
  assert.match(read('src/components/archives/CaseFileArchive.tsx'), /@\/data\/software['"]/);
  assert.match(read('src/components/archives/EngineeringCaseFiles.tsx'), /@\/data\/software['"]/);
});

test('the division pages draw their surfaces from server-read projections', () => {
  // The blueprint, the field and the rail are the route's own drawing. The
  // catalogue behind them is read on the server and narrowed to it.
  const cases = [
    ['src/app/web/page.tsx', 'SystemBlueprint', 'webSystemBlueprints()'],
    ['src/app/growth/page.tsx', 'SignalField', 'growthSignalChannels()'],
    ['src/app/products/page.tsx', 'FoundryWorld', 'softwareFoundryProducts()'],
    ['src/app/creative/page.tsx', 'MaterialLab', 'creativeMaterialDisciplines()'],
  ];
  for (const [file, component, reader] of cases) {
    const page = read(file);
    assert.match(page, new RegExp(reader), `${file} reads the projection`);
    assert.match(page, new RegExp(`${component}[^>]*`));
  }
  // And the client surfaces themselves hold no catalogue.
  for (const file of [
    'src/components/spatial/SystemBlueprint.tsx',
    'src/components/spatial/SignalField.tsx',
    'src/components/spatial/ProjectRail.tsx',
    'src/components/spatial/MaterialLab.tsx',
    'src/components/creative/AtelierLab.tsx',
    'src/components/products/foundry/FoundryWorld.tsx',
    'src/components/products/foundry/FoundryFallback.tsx',
    'src/components/products/foundry/FoundryScene.tsx',
  ]) {
    const reached = firstCatalogueIn(file);
    assert.equal(reached, null, `${file} reaches ${reached}`);
  }
});

test('the projections the browser draws agree with the catalogues they narrow', async () => {
  const software = await loadTypeScript('../src/data/software.ts');
  const field = await loadTypeScript('../src/data/software-field.ts');
  assert.equal(field.softwareFieldProducts().length, software.softwareProducts.length);
  for (const [index, product] of software.softwareProducts.entries()) {
    const projected = field.softwareFieldProducts()[index];
    assert.equal(projected.id, product.id);
    assert.equal(projected.slug, product.slug);
    assert.equal(projected.name, product.name);
    assert.deepEqual(projected.relatedIds, product.relatedIds);
    assert.deepEqual(projected.topology, product.topology);
  }
  assert.equal(field.softwareFoundryProducts().length, software.softwareProducts.length);
  for (const [index, product] of software.softwareProducts.entries()) {
    const projected = field.softwareFoundryProducts()[index];
    assert.equal(projected.id, product.id);
    assert.equal(projected.code, product.code);
    assert.equal(projected.slug, product.slug);
    assert.equal(projected.name, product.name);
    assert.equal(projected.shortName, product.shortName);
    assert.equal(projected.family, product.family);
    assert.equal(projected.status, product.status);
    assert.equal(projected.tagline, product.tagline);
    assert.equal(projected.version, product.version);
    assert.equal(projected.repository, product.repository);
    assert.equal(projected.liveUrl, product.liveUrl);
    assert.deepEqual(projected.technologies, product.technologies);
    // The Foundry shows few words: the long prose stays on the server.
    assert.equal('statement' in projected, false);
    assert.equal('capabilities' in projected, false);
    assert.equal('limitations' in projected, false);
  }

  const solutions = await loadTypeScript('../src/data/solutions.ts');
  const missions = await loadTypeScript('../src/data/solutions-field.ts');
  assert.equal(missions.missionSolutions().length, solutions.solutions.length);
  for (const [index, solution] of solutions.solutions.entries()) {
    const projected = missions.missionSolutions()[index];
    assert.equal(projected.id, solution.id);
    assert.equal(projected.slug, solution.slug);
    assert.equal(projected.title, solution.title);
    assert.deepEqual(projected.coreLabels, solution.core.map((layer) => layer.label));
    assert.equal(projected.optionalCount, solution.optional.length);
  }
});
