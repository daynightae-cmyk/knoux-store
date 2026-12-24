import * as esbuild from 'esbuild';
import { statSync } from 'node:fs';

/*
 * Repository copy of the KNOuX Living Identity (V3) build script.
 *
 * Differs from the upstream package build.mjs in one deliberate way: it does
 * not emit PREVIEW.html. The host application only ships the single runtime
 * bundle from dist/ (public/vendor/knoux-identity/knoux-identity.iife.js);
 * nothing from the demo preview page is copied into the platform.
 */
const common = {
  entryPoints: ['src/index.js'],
  bundle: true,
  minify: true,
  treeShaking: true,
  platform: 'browser',
  target: ['es2020'],
  legalComments: 'eof',
  loader: { '.css': 'text', '.woff2': 'dataurl' },
};
await esbuild.build({ ...common, format: 'esm', outfile: 'dist/knoux-identity.esm.js' });
await esbuild.build({
  ...common,
  format: 'iife',
  globalName: '__kx',
  footer: { js: 'window.KNOuXIdentity=__kx.default;' },
  outfile: 'dist/knoux-identity.iife.js',
});
for (const f of ['dist/knoux-identity.esm.js', 'dist/knoux-identity.iife.js']) {
  console.log(f, (statSync(f).size / 1024).toFixed(0) + ' KB');
}
