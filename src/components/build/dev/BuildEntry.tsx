'use client';

/**
 * Build entry - NSIS 82231 ("Welcome to KNOUX STORE").
 *
 * The landing opens on HeroBuild: the KNOuX mark centre stage as a
 * pulsing 3D glass object, with a single unambiguous call to action
 * ("Enter the Build workspace") and four raised-glass destination
 * cards orbiting around it. Everything else is atmospherics — nebula
 * banks, orbital rings, dust grain and the Earth limb — held off the
 * first frame so the page opens fast.
 *
 * The engineering workspace loads on demand (via `next/dynamic`) only
 * when the visitor steps through the mark, a stored intent exists, or
 * the URL carries `#workspace`. That split is what keeps the opening
 * from hanging: nothing below the landing is evaluated until it is
 * actually needed.
 *
 * The workspace is opened by a deliberate act, so it is loaded when it
 * is needed, not with the page.
 */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { BuildEntryGate } from './BuildEntryGate';
import { HeroBuild } from './HeroBuild';
import { cueAtmosphere } from './living-atmosphere';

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
    {workspace ? <Workspace registryCount={registryCount} /> : <HeroBuild onEnter={enterWorkspace} registryCount={registryCount} />}
  </>;
}
