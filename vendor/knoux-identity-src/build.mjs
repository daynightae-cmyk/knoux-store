import * as esbuild from 'esbuild';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';

/*
 * Repository copy of the KNOuX Living Identity (V3) build script.
 *
 * Two deliberate differences from the upstream package build.mjs:
 *
 * 1. It does not emit PREVIEW.html. The host application only ships the
 *    runtime bundles from dist/; nothing from the demo preview page is copied
 *    into the platform.
 *
 * 2. The shipped runtime is code-split so every file under public/ stays under
 *    the repository's 500 KB public-asset budget (scripts/public-assets.mjs).
 *    The full runtime with three.js is ~770 KB minified and cannot fit in one
 *    file. Build layout:
 *      - dist/knoux-identity.js + dist/chunks/*.js : the ESM split build.
 *      - public/vendor/knoux-identity/knoux-runtime.js + chunks/*.js : the
 *        same split build, copied for the browser. Entry ~176 KB; the two
 *        three.js shared chunks ~382 KB and ~357 KB - every file < 500 KB.
 *      - public/vendor/knoux-identity/knoux-identity.iife.js : a ~1 KB classic
 *        bootstrap that publishes window.KNOuXIdentity and lazily imports the
 *        ESM runtime on the first mount(). ?splash=off and returning visitors
 *        fetch only the bootstrap, exactly as before; a blocked bootstrap
 *        leaves window.KNOuXIdentity undefined and a rejected runtime import
 *        surfaces as a rejected mount(), which the host catches and falls back.
 *    The unsplit single-file ESM/IIFE builds remain in dist/ for inspection
 *    and are not shipped.
 */

const dist = 'dist';
const vendor = '../../public/vendor/knoux-identity';

const common = {
  bundle: true,
  minify: true,
  treeShaking: true,
  platform: 'browser',
  target: ['es2020'],
  legalComments: 'eof',
  loader: { '.css': 'text', '.woff2': 'dataurl' },
  entryPoints: { 'knoux-identity': 'src/index.js' },
};

for (const dir of [dist, `${dist}/chunks`, `${vendor}/chunks`]) mkdirSync(dir, { recursive: true });
for (const dir of [`${dist}/chunks`, `${vendor}/chunks`]) {
  for (const old of readdirSync(dir)) rmSync(`${dir}/${old}`, { force: true });
}
rmSync(`${dist}/knoux-identity.js`, { force: true });
rmSync(`${dist}/knoux-identity.esm.js`, { force: true });
rmSync(`${dist}/knoux-identity.iife.js`, { force: true });
rmSync(`${vendor}/knoux-runtime.js`, { force: true });

/*
 * The split build needs the three.js entry points named explicitly. esbuild
 * only creates shared chunks for modules reachable from more than one entry;
 * with one entry the whole runtime is inlined into a single 770 KB file. The
 * two probe entries force three.core.js and three.module.js into shared
 * chunks; their own outputs are thin re-export stubs and are deleted below.
 */
const split = await esbuild.build({
  ...common,
  entryPoints: {
    'knoux-identity': 'src/index.js',
    '_probe-three-core': 'node_modules/three/build/three.core.js',
    '_probe-three-renderer': 'node_modules/three/build/three.module.js',
  },
  format: 'esm',
  splitting: true,
  outdir: dist,
  entryNames: '[name]',
  chunkNames: 'chunks/[name]-[hash]',
  metafile: true,
});
for (const probe of ['_probe-three-core.js', '_probe-three-renderer.js']) {
  rmSync(`${dist}/${probe}`, { force: true });
}

for (const chunk of readdirSync(`${dist}/chunks`)) {
  writeFileSync(`${vendor}/chunks/${chunk}`, readFileSync(`${dist}/chunks/${chunk}`));
  rmSync(`${dist}/chunks/${chunk}`, { force: true });
}
rmSync(`${dist}/chunks`, { recursive: true, force: true });
writeFileSync(`${vendor}/knoux-runtime.js`, readFileSync(`${dist}/knoux-identity.js`));
rmSync(`${dist}/knoux-identity.js`, { force: true });

const loader = `/* KNOuX Living Identity bootstrap (classic script). The runtime is the code-split ESM build at knoux-runtime.js + chunks/ and is fetched on the first mount(). */
(function () {
  var base = "/vendor/knoux-identity/";
  var runtime = null;
  function load() {
    if (!runtime) runtime = import(base + "knoux-runtime.js").then(function (m) { return m.default || m.KNOuXIdentity || m; });
    return runtime;
  }
  var api = {
    version: "1.0.0",
    mount: function (options) { return load().then(function (rt) { return rt.mount(options); }); }
  };
  window.KNOuXIdentity = api;
})();
`;

const vendorLoader = `${vendor}/knoux-identity.iife.js`;
writeFileSync(vendorLoader, loader);

/* Unsplit single-file builds stay in dist/ for inspection; the host never serves them. */
await esbuild.build({ ...common, format: 'esm', outfile: `${dist}/knoux-identity.esm.js` });
await esbuild.build({ ...common, format: 'iife', globalName: '__kx', footer: { js: 'window.KNOuXIdentity=__kx.default;' }, outfile: `${dist}/knoux-identity.iife.js` });

const shipped = [
  vendorLoader,
  `${vendor}/knoux-runtime.js`,
  ...readdirSync(`${vendor}/chunks`).map((f) => `${vendor}/chunks/${f}`),
];
for (const file of shipped) console.log(file.replace(/^\.\.\/\.\.\//, ''), (statSync(file).size / 1024).toFixed(1) + ' KB');
const over = shipped.filter((f) => statSync(f).size > 500 * 1024);
if (over.length) {
  console.error('OVER 500 KB BUDGET:', over.join(', '));
  process.exitCode = 1;
}
