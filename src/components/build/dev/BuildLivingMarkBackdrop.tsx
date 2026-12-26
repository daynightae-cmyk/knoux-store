'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { buildMarkSamples } from '@/lib/knouxMark';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { ambientLevel, onAmbientLevel, type AmbientLevel } from '@/lib/motion/ambient-director';
import { readKnouxColor } from '@/lib/knoux-runtime-colors';

/** Persistent canonical identity; routes change the scatter impulse, never the pool. */
export function BuildLivingMarkBackdrop({ constellation = false }: { constellation?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const transition = useRef(0);
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const { state } = useBuildWorkspace();
  const stage = useRef(state.engineering.stage);
  const landing = useRef(pathname === '/build');
  useEffect(() => { pathnameRef.current = pathname; }, [pathname]);
  // The entry can swap between the constellation and the workspace without a
  // route change; the aperture placement must follow that swap.
  const [surfaceKey, setSurfaceKey] = useState(0);
  useEffect(() => {
    const bump = () => setSurfaceKey((key) => key + 1);
    window.addEventListener('knoux:build-surface', bump);
    return () => window.removeEventListener('knoux:build-surface', bump);
  }, []);

  useEffect(() => { stage.current = state.engineering.stage; landing.current = pathname === '/build'; transition.current = performance.now(); window.dispatchEvent(new Event('knoux:engineering-visual-state')); }, [pathname, state.engineering.stage]);

  // Keep the canonical particle pool mounted while positioning it over the
  // landing engine aperture. Layout changes never imply runtime transitions.
  useEffect(() => {
    const mark = canvas.current?.parentElement;
    const aperture = document.querySelector('.dev-engine');
    const container = mark?.parentElement;
    if (!mark || !container) return;
    if (!aperture) {
      // Release only the placement this effect owns. Wiping the whole inline
      // style would also wipe styles something else set on the mark -- and a
      // mark another surface hid must stay hidden.
      for (const property of ['inset', 'left', 'top', 'width', 'height']) mark.style.removeProperty(property);
      return;
    }
    let x = NaN, y = NaN, width = NaN, height = NaN;
    const place = () => {
      const target = aperture.getBoundingClientRect();
      const parent = container.getBoundingClientRect();
      const overlap = Math.min(56, Math.round(target.width * (target.width < 390 ? .1 : .14)));
      const left = Math.round(target.left - parent.left);
      const top = Math.round(target.top - parent.top) - overlap;
      if (left !== x || top !== y) {
        x = left; y = top;
        Object.assign(mark.style, { inset: 'auto', left: `${x}px`, top: `${y}px` });
      }
      if (target.width !== width || target.height + overlap !== height) {
        width = target.width; height = target.height + overlap;
        Object.assign(mark.style, { width: `${width}px`, height: `${height}px` });
      }
    };
    const observer = new ResizeObserver(place);
    observer.observe(aperture); observer.observe(container);
    const content = container.querySelector('main');
    content?.addEventListener('scroll', place, { passive: true });
    content?.addEventListener('toggle', place, true);
    place();
    // Font swaps shift the aperture after first layout; size observers alone
    // never fire for a pure position change.
    let live = true;
    document.fonts?.ready.then(() => { if (live) place(); }, () => {});
    return () => { live = false; observer.disconnect(); content?.removeEventListener('scroll', place); content?.removeEventListener('toggle', place, true); };
  }, [pathname, state.workspace.activeSurface, surfaceKey]);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const context = surface.getContext('2d');
    if (!context) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const colors = {
      blocked: readKnouxColor('--text-3'),
      resolved: readKnouxColor('--gold'),
      neutral: readKnouxColor('--text-1'),
      haloStrong: readKnouxColor('--brand', 0.46),
      haloSoft: readKnouxColor('--text-2', 0.25),
      haloCentered: readKnouxColor('--brand', 0.25),
      haloAmbient: readKnouxColor('--text-3', 0.18),
      haloEdge: readKnouxColor('--bg-2', 0.1),
      haloClear: readKnouxColor('--bg-0', 0),
      shadowCentered: readKnouxColor('--brand', 0.98),
      shadowAmbient: readKnouxColor('--text-2', 0.9),
    };
    const isCompact = window.innerWidth < 700;
    let level: AmbientLevel = ambientLevel();
    const budget = Math.min(isCompact ? 1200 : 3200, navigator.hardwareConcurrency <= 4 || state.preferences.density === 'low' ? 1700 : 3200);
    const started = performance.now();
    const samples = buildMarkSamples(budget);
    surface.dataset.particles = String(samples.length);
    surface.dataset.sampleMs = (performance.now() - started).toFixed(1);

    let width = 0, height = 0, frame = 0, last = 0, elapsed = 0;
    let visible = true; let paints = 0; let totalPaintMs = 0;
    const reduced = () => motion.matches || state.preferences.motion === 'reduced';
    // The mark is the product's identity, not its atmosphere. It keeps
    // moving at every ambient level -- a visitor who never asked for less
    // motion must still see the mark alive -- and the ambient level only
    // decides how much of itself it draws and how often. It stops for one
    // reason alone: the visitor asked for less motion.
    const particleBudget = () => (level === 'calm' ? Math.round(samples.length * 0.45) : level === 'still' ? Math.round(samples.length * 0.22) : samples.length);
    const cadence = () => (level === 'calm' ? 42 : level === 'still' ? 60 : 24);

    const draw = (now: number) => {
      // The IntersectionObserver callback is asynchronous; a frame queued
      // before it lands must not paint into a surface that is already hidden.
      // offsetParent is null for display:none, so the pause is synchronous.
      if (document.hidden || !visible || surface.offsetParent === null) {
        frame = 0;
        return;
      }

      const still = reduced();
      if (!still) frame = requestAnimationFrame(draw); else frame = 0;
      if (!still && now - last < cadence()) return;
      if (!reduced()) elapsed += Math.min((now - last) / 1000, 0.05);
      last = now;

      const paintStarted = performance.now();
      const active = ['RESOLVING', 'ROUTING', 'GENERATING', 'EXECUTING', 'VERIFYING'].includes(stage.current);
      const blocked = ['AUTH_REQUIRED', 'CONFIG_REQUIRED', 'PROVIDER_BLOCKED', 'EXECUTOR_NOT_CONNECTED'].includes(stage.current);
      const resolved = ['PLANNED', 'REVIEWING', 'COMPLETE'].includes(stage.current);
      const centered = landing.current;
      const centerX = width * (centered ? 0.5 : 0.69);
      const scale = Math.min(width * 0.68 / 3, height * (centered ? 0.82 : 0.8) / 5);
      const centerY = centered ? height - 37 - scale * 2.5 : height * 0.48;
      surface.dataset.state = stage.current;
      context.clearRect(0, 0, width, height);

      const halo = context.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        centered ? height * 0.6 : Math.max(width, height) * 0.78,
      );
      halo.addColorStop(0, centered ? colors.haloStrong : colors.haloSoft);
      halo.addColorStop(0.2, centered ? colors.haloCentered : colors.haloAmbient);
      halo.addColorStop(0.52, colors.haloEdge);
      halo.addColorStop(1, colors.haloClear);
      context.fillStyle = halo;
      context.fillRect(0, 0, width, height);

      const impulse = reduced() ? 0 : Math.exp(-Math.max(0, now - transition.current) / 900) * 0.11;
      const scatter = reduced() || blocked || resolved ? 0 : Math.pow(Math.max(0, Math.sin(elapsed / (active ? 3 : 6.2))), 10) * (active ? 0.1 : 0.025) + impulse;
      const pulse = reduced() || blocked ? 1 : 1 + Math.sin(elapsed * (active ? 2 : 0.8)) * (active ? 0.08 : 0.025);
      const wave = reduced() ? 0 : Math.sin(elapsed * 0.9) * 0.018;

      context.save();
      context.fillStyle = blocked ? colors.blocked : resolved ? colors.resolved : colors.neutral;
      context.shadowBlur = reduced() ? 8 : isCompact ? 17 : level === 'calm' ? 14 : 24;
      context.shadowColor = centered ? colors.shadowCentered : colors.shadowAmbient;
      context.beginPath();

      const drawn = particleBudget();
      for (let index = 0; index < drawn; index += 1) {
        const particle = samples[index];
        const phase = particle.random * Math.PI * 2;
        const breath = reduced() ? 1 : 1 + Math.sin(elapsed / 4.8 + particle.random * 6) * 0.014;
        const driftX = reduced() || blocked || resolved ? 0 : Math.sin(now * 0.0005 + particle.random * 10) * 0.035;
        const driftY = reduced() || blocked || resolved ? 0 : Math.cos(now * 0.00042 + particle.random * 12) * 0.03;
        const x = centerX + (particle.x * breath + Math.cos(phase) * (scatter + wave) * 5 + driftX) * scale;
        const y = centerY - (particle.y * breath + Math.sin(phase) * (scatter + wave) * 5 + driftY) * scale;
        const size = Math.max(0.6, particle.size * scale * 0.24 * pulse * (centered ? 1.35 : isCompact ? 0.9 : 1.1));
        context.rect(x, y, size, size);
      }

      context.fill();
      context.restore();

      totalPaintMs += performance.now() - paintStarted;
      surface.dataset.paints = String(++paints);
      surface.dataset.meanPaintMs = (totalPaintMs / paints).toFixed(2);
      surface.dataset.motion = reduced() ? 'stable' : 'animated';
      surface.dataset.loop = 'running';
    };

    const resize = () => {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const wake = () => {
      cancelAnimationFrame(frame);
      resize();
      // Surface the loop state so verification can wait for a genuine pause
      // instead of guessing from paint-counter samples on a loaded host.
      // offsetParent is null for display:none, so hiding the mark through its
      // container pauses the loop synchronously without waiting for the
      // IntersectionObserver's async callback.
      const still = reduced();
      const isHidden = document.hidden || !visible || surface.offsetParent === null;
      surface.dataset.loop = isHidden || constellation ? 'paused' : still ? 'stable' : 'running';
      if (!isHidden && !constellation) frame = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // While paused, never re-arm the loop on resize or state events; only a
      // fresh visibility callback may restart painting.
      if (!visible) { surface.dataset.loop = 'paused'; cancelAnimationFrame(frame); frame = 0; return; }
      wake();
    });

    observer.observe(surface);
    const sizeObserver = new ResizeObserver(wake);
    sizeObserver.observe(surface);
    const stopAmbient = onAmbientLevel((next) => {
      level = next;
      wake();
    });
    wake();
    document.addEventListener('visibilitychange', wake);
    motion.addEventListener('change', wake);
    window.addEventListener('resize', wake);
    window.addEventListener('knoux:engineering-visual-state', wake);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizeObserver.disconnect();
      stopAmbient();
      document.removeEventListener('visibilitychange', wake);
      motion.removeEventListener('change', wake);
      window.removeEventListener('resize', wake);
      window.removeEventListener('knoux:engineering-visual-state', wake);
    };
  }, [state.preferences.motion, state.preferences.density, constellation]);

  return <div className="dev-living-mark" data-engineering-stage={state.engineering.stage} aria-hidden="true"><canvas ref={canvas} data-state={state.engineering.stage} /></div>;
}
