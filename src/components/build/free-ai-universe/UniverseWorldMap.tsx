'use client';

import { useMemo } from 'react';
import styles from './free-ai-universe.module.css';

export type MapMarker = {
  providerId: string;
  providerName: string;
  label: string;
  type: 'HEADQUARTERS' | 'SUPPORTED_REGION' | 'PROVIDER_DECLARED_HOSTING_REGION' | 'VERIFIED_INFRASTRUCTURE_LOCATION';
  latitude: number;
  longitude: number;
  region: string | null;
  freeOffers: number;
  verification: string;
};

/** A selected marker is always larger than a clustered one, and a cluster larger than a single dot. */
function markerRadius(active: boolean, count: number): number {
  if (active) return 6;
  if (count > 1) return 5;
  return 4;
}

const WIDTH = 720;
const HEIGHT = 360;

/**
 * Coarse continent outlines in [longitude, latitude]. They exist only to place
 * the dot grid; they are not a geographic data source and carry no provider
 * meaning.
 */
const CONTINENTS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[-168, 65], [-140, 70], [-95, 72], [-60, 60], [-55, 47], [-70, 42], [-80, 25], [-97, 16], [-106, 23], [-125, 40], [-130, 55]],
  [[-81, 12], [-60, 10], [-35, -5], [-35, -23], [-53, -35], [-72, -52], [-75, -20]],
  [[-10, 36], [0, 44], [10, 58], [30, 70], [40, 60], [28, 40], [12, 37]],
  [[-17, 15], [10, 35], [35, 32], [43, 12], [52, 12], [40, -5], [35, -25], [20, -35], [12, -18], [8, 5]],
  [[40, 60], [60, 70], [100, 75], [140, 70], [145, 45], [122, 20], [105, 0], [95, 5], [75, 8], [58, 25], [45, 40]],
  [[113, -22], [130, -12], [145, -15], [153, -28], [145, -38], [125, -33]],
];

function project(longitude: number, latitude: number): { x: number; y: number } {
  return { x: ((longitude + 180) / 360) * WIDTH, y: ((90 - latitude) / 180) * HEIGHT };
}

function inside(point: [number, number], polygon: ReadonlyArray<readonly [number, number]>): boolean {
  let isInside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect = yi > point[1] !== yj > point[1] && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi;
    if (intersect) isInside = !isInside;
  }
  return isInside;
}

export function UniverseWorldMap({ markers, selectedId, onSelect }: Readonly<{
  markers: MapMarker[];
  selectedId: string | null;
  onSelect: (providerId: string) => void;
}>) {
  const dots = useMemo(() => {
    const grid: Array<{ x: number; y: number }> = [];
    const step = 3.2;
    for (let lat = -58; lat <= 84; lat += step) {
      for (let lon = -180; lon <= 180; lon += step) {
        if (CONTINENTS.some((polygon) => inside([lon, lat], polygon))) {
          const { x, y } = project(lon, lat);
          grid.push({ x, y });
        }
      }
    }
    return grid;
  }, []);

  /**
   * Group nearby headquarters so a dense city cluster (several providers in
   * San Francisco, for example) reads as one marker instead of overlapping
   * labels. Clustering is geometric only; it adds no provider meaning.
   */
  const clusters = useMemo(() => {
    const groups = new Map<string, { latitude: number; longitude: number; members: MapMarker[] }>();
    for (const marker of markers) {
      const key = `${Math.round(marker.latitude / 6)}:${Math.round(marker.longitude / 6)}`;
      const group = groups.get(key) ?? { latitude: 0, longitude: 0, members: [] };
      group.members.push(marker);
      groups.set(key, group);
    }
    return [...groups.values()].map((group) => ({
      key: group.members.map((member) => member.providerId).join(','),
      latitude: group.members.reduce((sum, member) => sum + member.latitude, 0) / group.members.length,
      longitude: group.members.reduce((sum, member) => sum + member.longitude, 0) / group.members.length,
      members: group.members,
    }));
  }, [markers]);

  if (markers.length === 0) {
    return <div className={styles.mapEmpty} role="img" aria-label="No verified provider locations available">No verified provider location has been recorded yet.</div>;
  }

  return <div className={styles.mapWrap}>
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.map} aria-label={`World map with ${markers.length} provider headquarters markers`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="knouxUniverseGlow" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.34" />
          <stop offset="60%" stopColor="var(--brand)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--bg-0)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="url(#knouxUniverseGlow)" />
      <g>{dots.map((dot, index) => {
        const phase = index % 3;
        const cls = phase === 0 ? styles.starA : phase === 1 ? styles.starB : styles.starC;
        return <circle
          key={`${dot.x}:${dot.y}`}
          cx={dot.x}
          cy={dot.y}
          r={phase === 0 ? 1.35 : 1.05}
          fill={phase === 0 ? 'var(--text-2)' : 'var(--brand)'}
          className={cls}
        />;
      })}</g>
      {clusters.map((cluster) => {
        const { x, y } = project(cluster.longitude, cluster.latitude);
        const active = cluster.members.some((member) => member.providerId === selectedId);
        const count = cluster.members.length;
        const single = count === 1 ? cluster.members[0] : null;
        const label = single ? single.providerName : `${count} providers`;
        const ariaLabel = single
          ? `${single.providerName}, ${single.label}, ${single.freeOffers} confirmed free offers`
          : `${count} providers, ${cluster.members.map((member) => member.providerName).join(', ')}`;
        const target = single ? single.providerId : cluster.members[0].providerId;
        const dotRadius = markerRadius(active, count);
        /*
         * Each marker is a single native SVG link, not a `role="button"` group.
         *
         * A group carrying `role="button"` and `tabIndex` sits inside the map
         * `<svg role="img">`, which axe reports as `nested-interactive`: the
         * interactive child is not a valid descendant of an image role. An SVG
         * anchor is a real focusable control with the browser's own Enter
         * activation and a focus ring, and it adds no second interactive parent.
         * Space is handled explicitly because a link, unlike a button, does not
         * activate on Space.
         */
        return <a key={cluster.key} href={`#provider-${target}`} className={styles.marker} aria-label={ariaLabel} aria-current={active ? 'true' : undefined} data-universe-marker={target} onClick={(event) => { event.preventDefault(); onSelect(target); }} onKeyDown={(event) => { if (event.key === ' ') { event.preventDefault(); onSelect(target); } }}>
          <circle cx={x} cy={y} r={active ? 20 : 13} fill="none" stroke={active ? 'var(--text-1)' : 'var(--brand)'} strokeWidth={1.2} className={styles.markerHalo} data-active={active ? 'true' : undefined} />
          <circle cx={x} cy={y} r={active ? 14 : 9} fill="var(--text-1)" opacity={0.08} />
          <circle cx={x} cy={y} r={dotRadius} fill={active ? 'var(--text-1)' : 'var(--brand)'} className={styles.markerDot} />
          {count > 1 ? <text x={x + 10} y={y + 4} className={styles.markerLabel}>{label}</text> : null}
          {single && active ? <text x={x + 10} y={y + 4} className={styles.markerLabel}>{label}</text> : null}
        </a>;
      })}
    </svg>
    <p className={styles.mapLegend}>Markers are provider headquarters from recorded geo facts. A headquarters marker is not an inference location.</p>
  </div>;
}
