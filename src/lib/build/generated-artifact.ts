import type { GeneratedProjectPlan } from './generated-project-contract';

/**
 * Turn a generated static project into one renderable, sandboxed document.
 *
 * The plan is model output, so it is untrusted. It is never executed in the
 * application's origin: the preview renders it in an iframe whose sandbox has
 * `allow-scripts` but deliberately **not** `allow-same-origin`, so the artifact
 * cannot read the app's storage, cookies or DOM.
 *
 * Local stylesheets and scripts are inlined because a `srcDoc` frame has no
 * base URL to resolve `./styles.css` against. Remote URLs are left untouched.
 * The revision is a content hash, so a new generation is a visibly new
 * artifact rather than a stale frame.
 */

export type GeneratedArtifact = {
  html: string;
  revision: string;
  files: number;
  entry: string;
};

function normalize(path: string): string {
  return path.trim().replace(/^\.?\//, '');
}

/** A small, stable content hash (FNV-1a), enough to identify a revision. */
export function artifactRevision(value: string): string {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function artifactFromPlan(plan: GeneratedProjectPlan | null | undefined): GeneratedArtifact | null {
  if (!plan || plan.kind !== 'static-web' || !Array.isArray(plan.files) || plan.files.length === 0) {
    return null;
  }

  const byPath = new Map<string, string>();
  for (const file of plan.files) {
    if (!file || typeof file.path !== 'string' || typeof file.content !== 'string') continue;
    const path = normalize(file.path);
    if (path) byPath.set(path, file.content);
  }

  const entry = 'index.html';
  const index = byPath.get(entry);
  if (!index) return null;

  let html = index.replace(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi, (match, href: string) => {
    const css = byPath.get(normalize(href));
    return css === undefined ? match : `<style data-knoux-artifact="${normalize(href)}">${css}</style>`;
  });

  html = html.replace(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (match, src: string) => {
    const js = byPath.get(normalize(src));
    return js === undefined ? match : `<script data-knoux-artifact="${normalize(src)}">${js}</script>`;
  });

  const revision = artifactRevision(
    `${plan.kind}\n${plan.files.map((file) => `${normalize(file.path)}:${file.content}`).join('\n')}`,
  );

  return { html, revision, files: plan.files.length, entry };
}