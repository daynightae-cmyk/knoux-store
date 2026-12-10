import { createHash } from 'node:crypto';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { basename, extname, join, relative, resolve, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const appRoot = resolve(root, 'src/app');
const docsDir = resolve(root, 'docs/visual-parity');
const qaDir = resolve(root, 'qa/visual-parity');
const git = process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git';
const sha256 = value => createHash('sha256').update(value).digest('hex');
const readJson = async path => JSON.parse((await readFile(resolve(root, path), 'utf8')).replace(/^\uFEFF/, ''));
const safePath = value => value.split(sep).join('/');

const map = {};
const set = (route, status, primary = [], supporting = [], blocked = [], note = null, redirectTo = null) => {
  map[route] = { status, primary, supporting, blocked, note, redirectTo };
};

set('/', 'PROTECTED', [], ['references/owner-cosmic-expansion-20261124/03-awaken-cinematic-experience.png'], [], 'Preserve the current Home arrival and particle hero; owner reference is scoped to Awaken overlay.');
set('/about', 'REFERENCE_BACKED', ['references/owner-cosmic-expansion-20261124/08-origin-room-cinematic.png'], ['references/owner-cosmic-expansion-20261124/04-eight-wings-constellation.png', 'references/owner-cosmic-expansion-20261124/07-founder-signature-experience.png'], [], 'Origin Room/Lamp and authentic founder portrait are protected.');
set('/account', 'NO_REFERENCE', [], [], [], 'Use real authentication/account state only.');
set('/build', 'PROTECTED', [], ['references/owner-curation-20261124/originals/KNOUX Build Command Stage-13.png', 'references/approved/store-20261123/13-build-hub.png', 'references/nsis/originals/82231.png', 'references/nsis/originals/82227.png'], ['build-v3:01'], 'Preserve living KNOUX arrival/wordmark, rails, status and entry behavior.');
set('/build#workspace', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/KNOUX Build Cosmic AI Workspace-15.png'], ['references/owner-curation-20261124/originals/KNOUX Build Neon AI Workspace-8.png', 'references/build V3/KNOuX AI App Generation Workspace-10.png', 'references/build V3/KNOuX AI Build & Generate Dashboard-7.png', 'references/build V3/KNOuX AI Build Workspace-9.png']);
set('/build/platform', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/KNOUX One Platform Command Hub-7.png'], ['references/nsis/originals/82227.png', 'references/nsis/originals/82236.png'], ['build-v3:01']);
set('/build/providers', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/knoux_provider_constellation_dashboard.png'], ['references/nsis/originals/82228.png', 'references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_23 PM-4.png'], ['build-v3:03'], 'One Provider Center. Constellation is the primary state; Intelligence Catalog is a named state variant. No fake health or credential state.');
map['/build/providers'].variants = ['references/owner-curation-20261124/originals/knoux_provider_intelligence_dashboard.png'];
set('/build/ai/models', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png'], ['references/owner-curation-20261124/originals/KNOUX Cosmic Provider Router-16.png'], ['build-v3:04', 'supporting:03_Model_Discovery_Real_UI.png'], 'Model availability and counts must come from the real catalog.');
set('/build/ai/router', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/KNOUX Cosmic Provider Router-16.png'], ['references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_25 PM-5.png'], ['build-v3:05', 'supporting:04_Model_Router.png'], 'No silent model auto-selection; real policy and manual controls only.');
set('/build/ai', 'REDIRECT', [], [], [], 'Redirect-only route.', '/build/ai/providers');
set('/build/ai/providers', 'REDIRECT', [], [], [], 'Redirect-only route; do not duplicate Provider Center.', '/build/providers');
set('/build/ai/control', 'BLOCKED_REFERENCE_MISSING', [], ['references/build V3/Agent Intelligence Control Dashboard-8.png'], [], 'Agent Intelligence image is for the Agents subview only; no invented telemetry.');
set('/build/ai/arena', 'NO_REFERENCE', [], [], [], 'No primary; do not invent rankings or live sessions.');
set('/build/ai/senshial', 'NO_REFERENCE', [], [], [], 'No primary; do not invent capability scores.');
set('/build/ai/usage', 'NO_REFERENCE', [], [], [], 'No primary; do not invent usage/cost telemetry.');
set('/build/engineering', 'BLOCKED_REFERENCE_MISSING', [], ['references/nsis/originals/82230.png', 'references/build V3/Agent Intelligence Control Dashboard-8.png'], ['build-v3:02', 'supporting:02_Operations_Real_UI.png'], 'Banner/Agents subview are supporting only; full overview composition is missing.');
set('/build/apps', 'BLOCKED_REFERENCE_MISSING', [], ['references/owner-curation-20261124/originals/KNOUX One Platform Command Hub-7.png', 'references/owner-curation-20261124/originals/KNOUX Build Command Stage-13.png', 'references/nsis/originals/82227.png'], ['build-v3:08', 'owner-curation:86354'], 'Restrained extension only; no invented apps or build history.');
set('/build/services', 'BLOCKED_REFERENCE_MISSING', [], [], ['build-v3:09', 'owner-curation:86355', 'supporting:03_Control_And_Services.png'], 'No fake running services or execution logs.');
set('/build/deployments', 'REFERENCE_BACKED', ['references/approved/store-20261123/09-build-deployment.png'], ['references/nsis/originals/82232.png', 'references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_22 PM-3.png'], ['build-v3:10', 'owner-curation:86353', 'supporting:02_Live_Release_Center.png', 'supporting:04_Deployments_Real_UI.png'], 'Owner control-plane composition is missing; use real OBSERVED/UNVERIFIED states.');
set('/build/terminal', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_26 PM-6.png'], ['references/nsis/originals/82234.png'], [], 'No simulated commands or unrestricted execution.');
set('/build/powershell', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_26 PM-6.png'], ['references/nsis/originals/82234.png'], [], 'Same canonical local runtime as /build/terminal.');
set('/build/docs', 'BLOCKED_REFERENCE_MISSING', [], [], ['build-v3:06', 'owner-curation:86357'], 'No fake articles, counts or authors.');
set('/build/settings', 'BLOCKED_REFERENCE_MISSING', [], ['references/nsis/originals/82235.png', 'references/nsis/originals/82226.png'], ['build-v3:07', 'owner-curation:86352', 'supporting:05_Provider_Setup_Real_UI.png'], 'NSIS art covers Manage/Device Link zones only; full workspace missing.');
set('/build/pipeline', 'REFERENCE_BACKED', ['references/build V3/KNOUX Live Build Orchestration-10.png'], ['references/owner-curation-20261124/originals/KNOUX Build Command Stage-13.png'], [], 'Only real stages/checkpoints; no fabricated progress.');

set('/command', 'NO_REFERENCE', [], ['references/approved/store-20261123/10-operations-command-center.png'], [], 'Shell/grammar support only; no fake analytics.');
for (const route of ['/command/analytics','/command/automations','/command/communities','/command/connections','/command/creative','/command/google','/command/intelligence','/command/leads','/command/reports','/command/settings','/command/social']) set(route, 'NO_REFERENCE');
set('/command/campaigns', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/KNOUX Growth Campaign Studio-12.png'], ['references/owner-curation-20261124/originals/KNOUX Growth Campaign Studio-14.png'], [], 'English/Arabic variants are one surface.');
set('/command/clients', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/KNOUX Growth Client Studio Dashboard.png'], ['references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_28 PM-8.png'], [], 'No invented clients.');

set('/creative', 'REFERENCE_BACKED', ['references/visual-library/originals/01-vanta-digital-atelier/index.html'], [], [], 'Render interactive mechanics first; do not copy its branding or copy.');
set('/creative/[slug]', 'SUPPORTING_ONLY', [], [], [], 'Parent composition only; no fake case study data.');
set('/docs/kx-private-vpn', 'NO_REFERENCE');
set('/engineering', 'REFERENCE_BACKED', ['references/visual-library/originals/10-golden-mind-lattice/index.html'], [], [], 'Render mechanics first; no fake architecture nodes.');
set('/growth', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_27 PM-7.png'], ['references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_28 PM-8.png', 'references/owner-curation-20261124/originals/KNOUX Growth Campaign Studio-12.png'], [], 'Keep demo/fixture labels; no invented campaigns.');
set('/growth/[slug]', 'SUPPORTING_ONLY', [], [], [], 'Parent composition only.');
set('/labs', 'REFERENCE_BACKED', ['references/visual-library/originals/02-science-lab-sdf-dot-matrix/index.html'], ['references/visual-library/originals/05-neural-bloom/main.js'], ['visual-library:05-no-index'], '05 is code-only, not a visual baseline.');
set('/login', 'REFERENCE_BACKED', ['references/owner-cosmic-expansion-20261124/10-authentication-arrival-chamber.png'], ['references/auth/embacy-signin-reference.html'], [], 'No fake session or provider availability.');
set('/register', 'SUPPORTING_ONLY', [], ['references/owner-cosmic-expansion-20261124/10-authentication-arrival-chamber.png'], [], 'Shared arrival chamber only; no dedicated registration composition.');
set('/account', 'NO_REFERENCE');
set('/forgot-password', 'NO_REFERENCE');
set('/update-password', 'NO_REFERENCE');

set('/products', 'REFERENCE_BACKED', ['references/owner-cosmic-expansion-20261124/02-software-product-universe.png'], ['references/visual-library/originals/08-detailed-solar-system/index.html'], [], 'Product Cinematic V2 is protected.');
set('/products/[slug]', 'REFERENCE_BACKED', ['references/owner-cosmic-expansion-20261124/06-product-explorer-live-experience.png'], [], [], 'No fake specs, prices or ratings.');
set('/solutions', 'REFERENCE_BACKED', ['references/owner-cosmic-expansion-20261124/05-solutions-mission-control.png'], ['references/visual-library/originals/06-cinematic-organizational-handoff/index.html', 'references/visual-library/originals/09-landscape-editorial-process/index.html']);
set('/solutions/[slug]', 'SUPPORTING_ONLY', [], [], [], 'Parent composition only.');
set('/web', 'REFERENCE_BACKED', ['references/owner-cosmic-expansion-20261124/01-web-systems-universe.png'], ['references/visual-library/originals/09-landscape-editorial-process/index.html']);
set('/web/[slug]', 'SUPPORTING_ONLY', [], [], [], 'Parent composition only.');
set('/work', 'REFERENCE_BACKED', ['references/visual-library/originals/03-marlow-vance-digital-marketer/index.html'], ['references/visual-library/originals/16-cinematic-3d-scroll-experience/index.html'], [], 'Render interactive mechanics; no fake clients or metrics.');

set('/wordpress', 'REFERENCE_BACKED', ['references/approved/store-20261123/01-arrival-experience.png'], ['references/owner-curation-20261124/originals/KNOUX WordPress Studio Dashboard-9.png', 'references/approved/store-20261123/11-wordpress-studio.png', 'references/approved/store-20261123/02-site-identity-setup.png']);
set('/wordpress/themes', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/KNOUX Neon WordPress Marketplace-5.png'], ['references/owner-curation-20261124/originals/KNOUX Neon WordPress Marketplace-6.png', 'references/approved/store-20261123/03-theme-explorer.png']);
set('/wordpress/plugins', 'REFERENCE_BACKED', ['references/owner-curation-20261124/originals/KNOUX WordPress Plugin Hub-10.png'], ['references/approved/store-20261123/05-plugin-intelligence.png']);
set('/wordpress/starter-sites', 'REFERENCE_BACKED', ['references/approved/store-20261123/04-starter-sites-blocks.png']);
set('/wordpress/blocks', 'SUPPORTING_ONLY', [], ['references/approved/store-20261123/04-starter-sites-blocks.png']);
set('/wordpress/solutions', 'SUPPORTING_ONLY', [], ['references/approved/store-20261123/08-hosting-infrastructure.png', 'references/approved/store-20261123/10-operations-command-center.png']);
set('/wordpress/patterns', 'SUPPORTING_ONLY', [], ['references/owner-curation-20261124/originals/ChatGPT Image Nov 23, 2026, 11_56_21 PM-2.png', 'references/approved/store-20261123/07-visual-website-composer.png']);

set('/store', 'NO_REFERENCE', [], [], [], 'No fake products, prices, orders, payments or stock.');
set('/store/admin', 'NO_REFERENCE', [], [], [], 'No fake orders, payments or inventory.');
set('/contact', 'NO_REFERENCE', [], [], [], 'Preserve real form semantics; no fake submission success.');
set('/signal', 'NO_REFERENCE');
for (const route of ['/signal/business','/signal/claim','/signal/lookup','/signal/my-number','/signal/my-number/activity','/signal/my-number/labels','/signal/my-number/privacy','/signal/my-number/reputation','/signal/settings','/signal/watchlist']) set(route, 'NO_REFERENCE');
for (const route of ['/support/kx-private-vpn','/legal/kx-private-vpn/privacy','/docs/kx-private-vpn','/software/kx-private-vpn','/software/kx-private-vpn/releases']) set(route, 'NO_REFERENCE');

async function walkPages(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walkPages(path));
    else if (entry.isFile() && entry.name === 'page.tsx') files.push(path);
  }
  return files;
}

const pageFiles = (await walkPages(appRoot)).sort();
const realRoutes = pageFiles.map(file => {
  const path = relative(appRoot, file).split(sep).join('/');
  return { route: path === 'page.tsx' ? '/' : '/' + path.replace(/\/page\.tsx$/, ''), pageFile: relative(root, file).split(sep).join('/') };
});
const refCache = new Map();
async function ref(path, role, note) {
  if (!refCache.has(path)) {
    const full = resolve(root, path);
    try {
      const bytes = await readFile(full);
      const info = await stat(full);
      refCache.set(path, { path, exists: true, sha256: sha256(bytes), bytes: info.size });
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      refCache.set(path, { path, exists: false, sha256: null, bytes: null });
    }
  }
  return { ...refCache.get(path), role, note: note ?? null };
}

const routes = [];
for (const item of realRoutes) {
  const mapping = map[item.route] ?? { status: 'NO_REFERENCE', primary: [], supporting: [], blocked: [], note: 'No primary owner-approved reference is mapped.' };
  const primary = await Promise.all((mapping.primary ?? []).map(path => ref(path, 'PRIMARY', mapping.note)));
  const supporting = await Promise.all((mapping.supporting ?? []).map(path => ref(path, 'SUPPORTING', mapping.note)));
  const variants = await Promise.all((mapping.variants ?? []).map(path => ref(path, 'VARIANT', mapping.note)));
  const missing = primary.filter(file => !file.exists);
  const status = mapping.status === 'REFERENCE_BACKED' && (primary.length === 0 || missing.length > 0) ? 'BLOCKED_REFERENCE_MISSING' : mapping.status;
  routes.push({
    route: item.route,
    pageFile: item.pageFile,
    status,
    configuredStatus: mapping.status,
    redirectTo: mapping.redirectTo ?? null,
    primary,
    variants,
    supporting,
    blockedReferenceIds: mapping.blocked ?? [],
    note: mapping.note ?? null,
    implementationParity: 'NOT_ASSESSED'
  });
}

const packs = [];
async function addPack(name, manifestPath, property, basePath, filenameField, hashField) {
  const manifest = JSON.parse((await readFile(resolve(root, manifestPath), 'utf8')).replace(/^\uFEFF/, ''));
  const records = [];
  for (const item of manifest[property] ?? []) {
    const path = basePath ? basePath + '/' + item[filenameField] : item[filenameField];
    const result = await ref(path, 'PACK_REFERENCE', name);
    const expected = String(item[hashField] ?? '').toLowerCase();
    records.push({ ...result, expectedSha256: expected || null, hashMatches: result.exists && expected ? result.sha256 === expected : null });
  }
  packs.push({
    name, manifestPath, declared: records.length,
    hashMatches: records.filter(item => item.hashMatches === true).length,
    missing: records.filter(item => !item.exists).length,
    mismatches: records.filter(item => item.hashMatches === false).length,
    files: records
  });
}
await addPack('approved-store-20261123', 'references/approved/store-20261123/manifest.json', 'images', 'references/approved/store-20261123', 'name', 'sha256');
await addPack('owner-cosmic-expansion-20261124', 'references/owner-cosmic-expansion-20261124/manifest.json', 'records', 'references/owner-cosmic-expansion-20261124', 'file', 'sha256');
await addPack('nsis', 'references/nsis/manifest.json', 'files', 'references/nsis/originals', 'file', 'sha256');
await addPack('owner-curation-20261124', 'references/owner-curation-20261124/originals/import-manifest.json', 'files', '', 'local_file', 'sha256');

const buildV3Dir = resolve(root, 'references/build V3');
const buildV3Names = (await readdir(buildV3Dir)).filter(name => extname(name).toLowerCase() === '.png').sort();
const buildV3Actual = [];
for (const name of buildV3Names) buildV3Actual.push(await ref('references/build V3/' + name, 'BUILD_V3_REFERENCE'));
const buildV3Index = await readFile(join(buildV3Dir, 'KNOUX_BUILD_V3_REFERENCE_INDEX.md'), 'utf8');
const indexMap = new Map();
for (const match of buildV3Index.matchAll(/^\|\s*(\d{2})\s*\|\s*(.*?)\s*\|/gm)) {
  const numericId = Number(match[1]);
  if (numericId >= 1 && numericId <= 32 && !indexMap.has(match[1])) indexMap.set(match[1], { id: match[1], indexedFilename: match[2].trim() });
}
const indexRows = [...indexMap.values()].sort((a, b) => a.id.localeCompare(b.id));
const buildV3Missing = indexRows.map(row => ({ ...row, exactFilePresent: buildV3Names.includes(row.indexedFilename) })).filter(row => !row.exactFilePresent);

const support = await readJson('references/store-20261123/build-supporting-manifest.json');
const shaIndex = new Map();
for (const directory of ['references/approved/store-20261123','references/owner-cosmic-expansion-20261124','references/nsis/originals','references/owner-curation-20261124/originals','references/build V3']) {
  const folder = resolve(root, directory);
  for (const entry of await readdir(folder, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isFile() || !['.png','.jpg','.jpeg','.webp'].includes(extname(entry.name).toLowerCase())) continue;
    const path = join(folder, entry.name);
    const digest = sha256(await readFile(path));
    const previous = shaIndex.get(digest) ?? [];
    previous.push(relative(root, path).split(sep).join('/'));
    shaIndex.set(digest, previous);
  }
}
const supportRows = (support.entries ?? []).map(entry => ({
  original: entry.original,
  expectedSha256: String(entry.sha256 ?? '').toLowerCase(),
  target: entry.target,
  decision: entry.decision,
  presentByHash: (shaIndex.get(String(entry.sha256 ?? '').toLowerCase()) ?? []).length > 0,
  existingCopies: shaIndex.get(String(entry.sha256 ?? '').toLowerCase()) ?? []
}));

const library = [];
const libraryRoot = resolve(root, 'references/visual-library/originals');
for (const folder of await readdir(libraryRoot, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  const dir = join(libraryRoot, folder.name);
  const names = await readdir(dir);
  const htmlPath = 'references/visual-library/originals/' + folder.name + '/index.html';
  const jsPath = 'references/visual-library/originals/' + folder.name + '/main.js';
  const html = names.includes('index.html') ? await ref(htmlPath, 'INTERACTIVE_REFERENCE') : null;
  const js = names.includes('main.js') ? await ref(jsPath, 'INTERACTIVE_REFERENCE_CODE') : null;
  library.push({ name: folder.name, renderableHtml: Boolean(html?.exists), indexHtml: html, mainJs: js, status: html?.exists ? 'RENDERABLE_INTERACTIVE_SOURCE' : 'BLOCKED_REFERENCE_MISSING' });
}

const head = execFileSync(git, ['rev-parse','HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const branch = execFileSync(git, ['branch','--show-current'], { cwd: root, encoding: 'utf8' }).trim();
const originMain = execFileSync(git, ['rev-parse','origin/main'], { cwd: root, encoding: 'utf8' }).trim();
const relation = execFileSync(git, ['rev-list','--left-right','--count','HEAD...origin/main'], { cwd: root, encoding: 'utf8' }).trim().split(/\s+/).map(Number);
const status = execFileSync(git, ['status','--porcelain=v1','-uall'], { cwd: root, encoding: 'utf8' }).trim().split(/\r?\n/).filter(Boolean);

const counts = Object.fromEntries(['REFERENCE_BACKED','SUPPORTING_ONLY','NO_REFERENCE','PROTECTED','BLOCKED_REFERENCE_MISSING','REDIRECT'].map(key => [key, routes.filter(row => row.status === key).length]));
const manifest = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  repository: { root: 'K:\\Knoux Projects\\KNOuX Store\\Base', branch, head, originMain, headAheadOfOriginMain: relation[0], headBehindOriginMain: relation[1], uncommittedPathCount: status.length },
  router: { source: 'src/app/**/page.tsx', routeCount: realRoutes.length, routes },
  routeStatusCounts: counts,
  referencePacks: packs,
  buildV3: { indexedImageCount: indexRows.length, actualPngCount: buildV3Names.length, actualFiles: buildV3Actual, missingIndexedEntries: buildV3Missing },
  buildSupportingPack: { declared: supportRows.length, presentBySha256: supportRows.filter(row => row.presentByHash).length, missingBySha256: supportRows.filter(row => !row.presentByHash).length, entries: supportRows },
  visualLibrary: library,
  referenceFiles: [...refCache.values()].sort((a,b) => a.path.localeCompare(b.path))
};

const table = routes.map(row => {
  const primary = row.primary.map(file => file.path + ' [' + (file.sha256?.slice(0,12) ?? 'MISSING') + ']').join('<br>') || '—';
  const variants = (row.variants ?? []).map(file => file.path + ' [' + (file.sha256?.slice(0,12) ?? 'MISSING') + ']').join('<br>') || '—';
  const supporting = row.supporting.map(file => file.path + ' [' + (file.sha256?.slice(0,12) ?? 'MISSING') + ']').join('<br>') || '—';
  const gaps = [...row.blockedReferenceIds, ...row.primary.filter(file => !file.exists).map(file => file.path)].join('<br>') || '—';
  return '| ' + row.route + ' | ' + row.pageFile + ' | ' + row.status + ' | ' + primary + ' | ' + variants + ' | ' + supporting + ' | ' + gaps + ' | NOT_ASSESSED |';
});
const matrix = [
  '# KNOUX Store — Route / Reference Matrix','',
  'Generated: ' + manifest.generatedAt,'',
  '- HEAD: ' + head,
  '- Branch: ' + branch,
  '- origin/main: ' + originMain,
  '- Router source: src/app/**/page.tsx',
  '- Actual page routes: ' + realRoutes.length,
  '- Status counts: ' + Object.entries(counts).map(([key,value]) => key + ' ' + value).join(' · '),'',
  '> REFERENCE_BACKED means an assigned primary file exists and its SHA-256 was computed. It does not mean the implementation has been visually compared or passed.','',
  '| Route | Page file | Mapping status | Primary reference | State variants | Supporting reference(s) | Missing / blocked | Runtime parity |',
  '|---|---|---|---|---|---|---|---|',
  ...table,
  '',
  '## Non-page visual surfaces','',
  '| Surface | Parent route | Mapping status | Authority |',
  '|---|---|---|---|',
  '| /build#workspace | /build | REFERENCE_BACKED | owner-curation/KNOUX Build Cosmic AI Workspace-15.png |',
  '| Build split, preview, code, profile and model views | /build | REFERENCE_BACKED | Build V3 IDs 13, 17, 19, 23, 24, 26, 28 and 32; runtime output remains unverified |',
  '',
  '## Interpretation','',
  '- Redirects remain explicit rows; their canonical destination owns the composition.',
  '- Protected surfaces are not open redesign targets.',
  '- Supporting references cannot be promoted to primary authority without owner approval.',
  '- Missing references remain gaps. Do not replace them with generated or unrelated artwork.',
  '- No visual parity claim is allowed before production-build capture and numeric image comparison.'
].join('\n') + '\n';

await writeFile(join(docsDir, 'REFERENCE_MANIFEST.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
await writeFile(join(docsDir, 'ROUTE_MATRIX.md'), matrix, 'utf8');
const summary = {
  head, branch, originMain, ahead: relation[0], behind: relation[1], uncommittedPathCount: status.length,
  routeCount: realRoutes.length, routeStatusCounts: counts,
  referencePacks: packs.map(pack => ({ name: pack.name, declared: pack.declared, hashMatches: pack.hashMatches, missing: pack.missing, mismatches: pack.mismatches })),
  buildV3: { indexed: indexRows.length, actualPngs: buildV3Names.length, missingIndexed: buildV3Missing.length },
  buildSupportingPack: { declared: supportRows.length, presentByHash: supportRows.filter(row => row.presentByHash).length, missingByHash: supportRows.filter(row => !row.presentByHash).length },
  visualLibrary: library.map(item => ({ name: item.name, status: item.status }))
};
await writeFile(join(qaDir, 'inventory-summary.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(summary, null, 2));
