'use client';

/**
 * Build entry - NSIS 82231 ("Welcome to KNOUX STORE").
 *
 * `/build` is the deterministic creation workspace. The cinematic HeroBuild
 * remains available at `/build?intro=1`; remembered intent or a restored
 * project never changes which surface a public Build link opens.
 *
 * `/build#workspace` is the explicit Preview compatibility destination. It
 * selects Preview and moves focus to the workspace; bare `/build` selects the
 * composer. Back/Forward therefore restores the same surface every time.
 *
 * The engineering workspace loads on demand through `next/dynamic`; the
 * introduction and its atmospherics are evaluated only for the explicit intro.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { BuildEntryGate } from './BuildEntryGate';
import { HeroBuild } from './HeroBuild';
import { cueAtmosphere } from './living-atmosphere';
import type { DashboardTemplate } from './BuildDashboard';

const Workspace = dynamic(
  () => import('./DevWorkspaceHome').then((module) => module.DevWorkspaceHome),
  { ssr: false, loading: () => null },
);

export function BuildEntry({ registryCount, templates, introduction = false }: { registryCount?: number; templates?: readonly DashboardTemplate[]; introduction?: boolean }) {
  const { dispatch } = useBuildWorkspace();
  const [previewMode, setPreviewMode] = useState(false);
  const focusWorkspace = useRef(false);

  useEffect(() => {
    const sync = () => {
      const atWorkspace = window.location.hash === '#workspace';
      setPreviewMode(atWorkspace);
      dispatch({ type: 'surface/active', surface: atWorkspace ? 'preview' : 'genesis' });
      if (atWorkspace) focusWorkspace.current = true;
    };
    // Mount honours only the explicit `#workspace` deep link. A bare `/build`
    // mount must NOT force `genesis`: the R3 shell keys its content warp by the
    // active view, so every BUILD/PREVIEW/CODE/REGISTRY switch remounts this
    // subtree, and a mount-time reset would immediately undo the operator's
    // choice (measured: «Open Preview & Code» and the REGISTRY tab snapped back
    // to BUILD). Hash changes keep the full back/forward contract.
    if (window.location.hash === '#workspace') sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [dispatch]);

  useEffect(() => {
    if (!previewMode || !focusWorkspace.current) return;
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
  }, [previewMode]);

  const showWorkspace = !introduction || previewMode;
  useEffect(() => {
    document.documentElement.toggleAttribute('data-build-constellation', !showWorkspace);
    window.dispatchEvent(new Event('knoux:build-surface'));
    return () => document.documentElement.removeAttribute('data-build-constellation');
  }, [showWorkspace]);

  const enterWorkspace = useCallback(() => {
    cueAtmosphere('wake');
    const { pathname, search } = window.location;
    // `?gate=1` is a one-shot replay request, not workspace state. R3 switches
    // remount this subtree; preserving it here would reopen the modal, make the
    // workspace inert again, and trap the operator immediately after entry.
    const params = new URLSearchParams(search);
    params.delete('gate');
    const query = params.toString();
    window.history.pushState(window.history.state, '', `${pathname}${query ? `?${query}` : ''}#workspace`);
    focusWorkspace.current = true;
    dispatch({ type: 'surface/active', surface: 'preview' });
    setPreviewMode(true);
  }, [dispatch]);

  return <>
    <BuildEntryGate onEnter={enterWorkspace} />
    {showWorkspace ? <Workspace registryCount={registryCount} templates={templates} /> : <HeroBuild onEnter={enterWorkspace} registryCount={registryCount} />}
  </>;
}
