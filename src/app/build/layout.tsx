import type { ReactNode } from 'react';
import { BuildStateProvider } from '@/components/build/workspace/KnouxBuildWorkspace';
import { BuildSessionProvider } from '@/components/build/workspace/BuildSession';
import { DevWorkspaceShell } from '@/components/build/dev/DevWorkspaceShell';
import { softwareProducts } from '@/data/software';
import { readBuildSession } from '@/lib/build/session';
import '@/components/build/workspace/build-os.css';
import '@/components/build/dev/dev-workspace.css';
import '@/components/build/dev/dev-cinematic.css';
import '@/components/build/dev/dev-connected.css';
import '@/components/build/dev/engineering-os.css';
import '@/components/build/dev/visual-v3.css';
import '@/components/build/dev/landing-v3.css';
import '@/components/build/dev/build-signature.css';
import '@/components/build/dev/build-stage.css';
import '@/components/build/dev/dev-companion-overrides.css';
/* Workspace enhancement layer for Engineering/Pipeline/Apps surfaces. */
import '@/components/build/dev/workspace-enhancements.css';
/* VISUAL_R3 is loaded last: the 100dvh grid shell, compact header and edge
   smoke are the measured composition for /build (Hub + Build Studio). */
import '@/components/build/r3/visual-r3.css';
/* The creative crest pass layers ambient washes, edge light and hover depth
   over the R3 grammar; it must load after it so its refinements win. */
import '@/components/build/r3/visual-crest.css';

export const dynamic = 'force-dynamic';

/**
 * The software registry is read here, on the server, and only the facts the
 * shell displays are handed down. The registry itself is the institution's
 * catalogue: the rail lists all of it (owner doc task 1.2 — the three products
 * the old `slice(0, 4)` hid are real registry entries too), while Build routes
 * download only these three identity fields, never the full records.
 */
const shellProjects = softwareProducts.map((product) => ({ id: product.id, slug: product.slug, name: product.name }));
const registryCount = softwareProducts.length;

export default async function BuildLayout({ children }: { children: ReactNode }) {
  /* One identity read per request. It only tells the client which guarded
     reads are worth attempting; all enforcement remains in the API guards. */
  const session = await readBuildSession();
  /* BuildSessionProvider must wrap BuildStateProvider: the workspace reducer
     provider reads the server-proven session policy (`canRead`) to decide
     whether its fact reads are worth issuing. When it sat outside the session
     provider it only ever saw the closed client default and refused every
     read, including a local checkout the guard allows. */
  return <BuildSessionProvider session={session}>
    <BuildStateProvider>
      {/*
        Arms the KNOUX arrival before the first paint. This has to be an inline
        script: if the boot waited for hydration, the platform would paint, then
        get covered, which is the exact flash a boot exists to prevent.
        It arms a fresh `/build` arrival, and an explicit `?boot=1` replay on any
        `/build` route — never a plain deep link into an operational surface,
        never a reduced-motion host, and never twice in a tab. A remembered
        intent also counts as a return visit: the visitor has already entered
        this workspace here. The overlay itself is rendered by BuildBootSequence
        and stays display:none without this attribute.
      */}
      <script dangerouslySetInnerHTML={{ __html: `(function(){try{
var path=window.location.pathname.replace(/\\/+$/,'');
var isHub=path==='/build';
if(!isHub&&path.indexOf('/build/')!==0)return;
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var force=/[?&]boot=1(?:&|$)/.test(window.location.search);
if(!isHub&&!force)return;
if(!force&&window.sessionStorage.getItem('knoux-build-boot'))return;
document.documentElement.dataset.buildBoot='armed';
}catch(e){}})();` }} />
      <DevWorkspaceShell projects={shellProjects} registryCount={registryCount}>{children}</DevWorkspaceShell>
    </BuildStateProvider>
  </BuildSessionProvider>;
}
