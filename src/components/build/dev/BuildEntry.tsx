'use client';

/**
 * The Build entry.
 *
 * /build opens on the Welcome composition (NSIS 82231) - the whole page is
 * the reference, rendered as code. The engineering workspace opens when an
 * intent exists (a stored sentence, the entry gate, the launcher) or when the
 * visitor steps through the central particle mark. The One Platform
 * constellation (NSIS 82227) is preserved at /build/platform. The gate is
 * mounted here so ?intro=1 reaches it from either surface.
 */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { BuildEntryGate } from './BuildEntryGate';
import { BuildWelcomePage } from './BuildWelcomePage';
import { cueAtmosphere } from './living-atmosphere';

/**
 * The workspace is not part of the landing.
 *
 * The landing is the whole viewport for one screen. The workspace behind it
 * is a large client program — the composer, the model navigator, the provider
 * surface, the plan monitor. Loading it with the landing made the browser
 * evaluate the workspace before it could present the first frame, which is
 * what a visitor experiences as a page that hangs and then arrives.
 *
 * The workspace is opened by a deliberate act — stepping through the mark, a
 * stored intent, a project — so it is loaded when it is needed.
 */
const Workspace = dynamic(
  () => import('./DevWorkspaceHome').then((module) => module.DevWorkspaceHome),
  { ssr: false, loading: () => null },
);

export function BuildEntry({ registryCount }: { registryCount?: number }) {
  const { state, dispatch } = useBuildWorkspace();
  const [entered, setEntered] = useState(false);
  const focusWorkspace = useRef(false);

  useEffect(() => {
    const sync = () => {
      const atWorkspace = window.location.hash === '#workspace';
      setEntered(atWorkspace);
      if (atWorkspace) {
        focusWorkspace.current = true;
        dispatch({ type: 'surface/active', surface: 'preview' });
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [dispatch]);

  /**
   * The keyboard follows the workspace, not the navigation.
   *
   * The workspace is loaded on demand, so the region it renders is not in the
   * document yet when the navigation that opened it lands. The focus waits
   * for the region instead of for the moment: the visitor who steps through
   * the mark arrives with the caret inside the workspace, whether the
   * workspace took ten milliseconds or ten seconds to arrive.
   */
  useEffect(() => {
    if (!entered || !focusWorkspace.current) return;
    const deadline = performance.now() + 5000;
    let frame = 0;
    const settle = () => {
      const region = document.getElementById('build-workspace');
      if (region) {
        region.focus();
        focusWorkspace.current = false;
        return;
      }
      if (performance.now() < deadline) frame = requestAnimationFrame(settle);
    };
    settle();
    return () => cancelAnimationFrame(frame);
  }, [entered]);

  // The persistent particle pool lives beside the landing engine aperture.
  // On the constellation it would paint a second mark over the sphere, so it
  // rests invisible here; entering the workspace reveals the same canvas.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-build-constellation', !entered && !state.intent);
    window.dispatchEvent(new Event('knoux:build-surface'));
    return () => document.documentElement.removeAttribute('data-build-constellation');
  }, [entered, state.intent]);

  const workspace = entered || Boolean(state.intent) || Boolean(state.projectRef);
  function enterWorkspace() {
    cueAtmosphere('wake');
    const { pathname, search } = window.location;
    window.history.pushState(window.history.state, '', `${pathname}${search}#workspace`);
    focusWorkspace.current = true;
    dispatch({ type: 'surface/active', surface: 'preview' });
    setEntered(true);
  }

  return <>
    <BuildEntryGate />
    {workspace ? <Workspace registryCount={registryCount} /> : <BuildWelcomePage onEnter={enterWorkspace} />}
  </>;
}
