'use client';

/**
 * UniverseLiveMap — the FAU headquarters map, ported from the owner-built
 * reference app and fed by the canonical catalogue snapshot.
 *
 * Composition (reference parity): real country geometry (world-atlas 110m),
 * graticule, drag/zoom camera with eased animation, scan sweep, glowing pins
 * with halo pulse, cluster count badges that fan out at zoom, and zoom tools.
 *
 * Data law: pins come only from verified catalogue geo facts
 * (type === 'HEADQUARTERS' with recorded coordinates). The reference's own
 * honesty rules are kept verbatim in spirit: a headquarters marker is not an
 * inference location, and providers without coordinates are listed, not
 * invented.
 *
 * Colour law: every stroke/fill reads the canonical KNOUX tokens — no raw
 * hex values in source.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type topojson from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';
import styles from './free-ai-universe.module.css';

export type LivePin = {
  id: string;
  name: string;
  label: string;
  region: string;
  lat: number;
  lon: number;
};

type Camera = { x: number; y: number; k: number };

const CX = 500;
const CY = 260;

export function UniverseLiveMap({ pins, activeId, onSelect }: Readonly<{
  pins: LivePin[];
  activeId: string | null;
  onSelect: (providerId: string) => void;
}>) {
  const geo = useMemo(() => {
    /* world-atlas ships an untyped Topology JSON; one `unknown` hop then a
       typed view keeps the d3-geo/topojson generics happy without any `any`. */
    /* Turbopack JSON interop may wrap the module as { default: topology }. */
    const atlas = ((world as { default?: unknown }).default ?? world) as unknown as topojson.Topology;
    const topology = atlas;
    const landObject = topology.objects.land as topojson.GeometryCollection;
    const countriesObject = topology.objects.countries as topojson.GeometryCollection;
    const land = feature(topology, landObject) as unknown as GeoJSON.FeatureCollection;
    const borders = mesh(
      topology,
      countriesObject,
      (a: topojson.GeometryObject, b: topojson.GeometryObject) => a !== b,
    ) as unknown as GeoJSON.MultiLineString;
    const projection = geoEquirectangular().fitExtent(
      [
        [28, 36],
        [972, 488],
      ],
      land,
    );
    const path = geoPath(projection);
    return {
      landD: path(land) ?? '',
      borderD: path(borders) ?? '',
      gratD: path(geoGraticule10()) ?? '',
      projection,
    };
  }, []);

  const projected = useMemo(
    () =>
      pins.flatMap((pin) => {
        const xy = geo.projection([pin.lon, pin.lat]);
        if (!xy) return [];
        return [{ ...pin, x: xy[0], y: xy[1] }];
      }),
    [geo, pins],
  );

  const groups = useMemo(() => {
    const map = new Map<string, typeof projected>();
    for (const pin of projected) {
      const key = `${pin.lat.toFixed(2)}|${pin.lon.toFixed(2)}`;
      const list = map.get(key) ?? [];
      list.push(pin);
      map.set(key, list);
    }
    return [...map.values()];
  }, [projected]);

  /* One label per well-spaced cluster so dense coasts stay readable. */
  const labelIds = useMemo(() => {
    const kept: Array<{ x: number; y: number; id: string }> = [];
    for (const group of groups) {
      const anchor = group[0];
      if (!anchor) continue;
      const crowded = kept.some((point) => {
        const dx = point.x - anchor.x;
        const dy = point.y - anchor.y;
        return dx * dx + dy * dy < 70 * 70;
      });
      if (!crowded) kept.push({ x: anchor.x, y: anchor.y, id: anchor.id });
    }
    return new Set(kept.map((point) => point.id));
  }, [groups]);

  const [cam, setCam] = useState<Camera>({ x: 0, y: 0, k: 1 });
  const camRef = useRef(cam);
  const target = useRef(cam);
  const raf = useRef(0);
  const reduce = useRef(false);
  const drag = useRef<null | { x: number; y: number; cx: number; cy: number; moved: boolean }>(null);
  const suppress = useRef(false);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function kick() {
    cancelAnimationFrame(raf.current);
    const step = () => {
      const current = camRef.current;
      const nextTarget = target.current;
      const next = reduce.current
        ? { ...nextTarget }
        : {
            x: current.x + (nextTarget.x - current.x) * 0.2,
            y: current.y + (nextTarget.y - current.y) * 0.2,
            k: current.k + (nextTarget.k - current.k) * 0.2,
          };
      const done =
        Math.abs(next.x - nextTarget.x) < 0.35 &&
        Math.abs(next.y - nextTarget.y) < 0.35 &&
        Math.abs(next.k - nextTarget.k) < 0.008;
      const settled = done ? { ...nextTarget } : next;
      camRef.current = settled;
      setCam(settled);
      if (!done) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }

  function zoomTo(x: number, y: number) {
    const k = 4.8;
    target.current = { k, x: -k * (x - CX), y: -k * (y - CY) };
    kick();
  }

  function zoomBy(factor: number) {
    const k = Math.min(8, Math.max(1, target.current.k * factor));
    if (k <= 1.02) target.current = { x: 0, y: 0, k: 1 };
    else {
      const ratio = k / target.current.k;
      target.current = { k, x: target.current.x * ratio, y: target.current.y * ratio };
    }
    kick();
  }

  const fanned = cam.k >= 2.4;
  const unplaced = pins.length === 0;

  if (unplaced) {
    return <div className={styles.mapEmpty} role="img" aria-label="No verified provider headquarters recorded">No verified provider headquarters has been recorded yet.</div>;
  }

  return <div className={styles.mapStage}>
    <svg
      viewBox="0 0 1000 520"
      role="group"
      aria-label="Headquarters map. Pins are company seats, not inference sites. Tab to a pin, then press Enter or Space to open it."
      onPointerDown={(event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        drag.current = { x: event.clientX, y: event.clientY, cx: target.current.x, cy: target.current.y, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const current = drag.current;
        if (!current) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const dx = (event.clientX - current.x) * (1000 / rect.width);
        const dy = (event.clientY - current.y) * (520 / rect.height);
        if (Math.abs(dx) + Math.abs(dy) > 4) current.moved = true;
        target.current = { ...target.current, x: current.cx + dx, y: current.cy + dy };
        kick();
      }}
      onPointerUp={() => {
        if (drag.current?.moved) suppress.current = true;
        drag.current = null;
      }}
    >
      <defs>
        <linearGradient id="fauScanGrad" x1="0" x2="1">
          <stop offset="0%" stopColor="var(--knoux-8)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--gold)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--knoux-8)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1000" height="520" className={styles.mapOcean} />
      <g transform={`translate(${CX + cam.x} ${CY + cam.y}) scale(${cam.k}) translate(${-CX} ${-CY})`}>
        <path className={styles.mapGrat} d={geo.gratD} />
        <path className={styles.mapLand} d={geo.landD} />
        <path className={styles.mapBorders} d={geo.borderD} />
        {groups.map((group) => {
          const anchor = group[0];
          if (!anchor) return null;
          return group.map((pin, index) => {
            const spread = fanned && group.length > 1;
            if (!spread && index > 0) return null;
            const angle = (Math.PI * 2 * index) / group.length - Math.PI / 2;
            const radius = spread ? 30 / cam.k : 0;
            const x = anchor.x + Math.cos(angle) * radius;
            const y = anchor.y + Math.sin(angle) * radius;
            const hot = activeId === pin.id || hover === pin.id;
            const countBadge = !spread && group.length > 1;
            /* What the pin shows is what its name starts with: the city (or
               provider name when focused/spread) plus the count badge. Axe
               label-content-name-mismatch requires the visible words to be a
               contiguous part of the accessible name. */
            const shownText = spread || hot ? pin.name : pin.label.split(',')[0];
            const visibleLead = countBadge ? `${group.length} ${shownText}` : shownText;
            const pinName = `${visibleLead} — ${pin.name}, headquarters ${pin.label}`;
            return <g
              key={pin.id}
              className={styles.mapPin}
              tabIndex={0}
              role="button"
              aria-pressed={activeId === pin.id}
              aria-label={pinName}
              onMouseEnter={() => setHover(pin.id)}
              onMouseLeave={() => setHover((value) => (value === pin.id ? null : value))}
              onClick={(event) => {
                event.stopPropagation();
                if (suppress.current) { suppress.current = false; return; }
                if (group.length > 1 && !spread) zoomTo(anchor.x, anchor.y);
                else onSelect(pin.id);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  if (group.length > 1 && !spread) zoomTo(anchor.x, anchor.y);
                  else onSelect(pin.id);
                }
              }}
            >
              {spread ? <line className={styles.mapFanLine} x1={anchor.x} y1={anchor.y} x2={x} y2={y} /> : null}
              <circle className={styles.pinGlow} cx={x} cy={y} r={16} />
              <circle className={styles.pinHalo} cx={x} cy={y} r={11} />
              <circle className={styles.pinRing} cx={x} cy={y} r={hot ? 8.5 : 7} />
              <circle className={styles.pinCore} cx={x} cy={y} r={hot ? 4.2 : 3.6} />
              {countBadge ? <>
                <circle className={styles.pinCountDot} cx={x + 9} cy={y - 8} r={8.5} />
                <text className={styles.pinCount} x={x + 9} y={y - 4.2} textAnchor="middle">{group.length}{' '}</text>
              </> : null}
              {spread || hot || labelIds.has(anchor.id) ? (
                <text className={styles.pinLabel} x={x} y={y - 16} textAnchor="middle">{shownText}</text>
              ) : null}
            </g>;
          });
        })}
      </g>
      <rect className={styles.mapScan} x="0" y="0" width="140" height="520" />
    </svg>
    <div className={styles.mapTools}>
      <button type="button" className={styles.mapTool} onClick={() => zoomBy(1.4)} aria-label="Zoom in">+</button>
      <button type="button" className={styles.mapTool} onClick={() => zoomBy(1 / 1.4)} aria-label="Zoom out">−</button>
      <button type="button" className={styles.mapTool} onClick={() => zoomBy(0)}>World</button>
    </div>
  </div>;
}
