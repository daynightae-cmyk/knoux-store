import { readKnouxColor } from '@/lib/knoux-runtime-colors';

/**
 * Shared contract between the Origin Room shell and its WebGL scene.
 *
 * This module exists so the room can load its three.js canvas through a
 * dynamic `ssr: false` import without the shell importing `three` itself.
 * It holds data, types and pure helpers only — no rendering code.
 */

export type AnchorId = 'identity' | 'build' | 'work' | 'method' | 'founder';
export type Phase = 'closed' | 'waking' | 'ready';

export function readOriginRoomColors() {
  return {
    bg0: readKnouxColor('--bg-0'),
    bg1: readKnouxColor('--bg-1'),
    bg2: readKnouxColor('--bg-2'),
    text1: readKnouxColor('--text-1'),
    text2: readKnouxColor('--text-2'),
    text3: readKnouxColor('--text-3'),
    brand: readKnouxColor('--brand'),
  };
}

export type OriginRoomColors = ReturnType<typeof readOriginRoomColors>;

export const anchors: ReadonlyArray<{
  id: AnchorId;
  index: string;
  label: string;
  title: string;
  body: string;
  href?: string;
  action?: string;
}> = [
  {
    id: 'identity',
    index: '01',
    label: 'LIVING MARK',
    title: 'Who we are',
    body: 'KNOuX is a digital headquarters. Eight divisions share one data model, one motion grammar and one engineering practice.',
    href: '#institutional-wings',
    action: 'Explore the eight wings',
  },
  {
    id: 'build',
    index: '02',
    label: 'WORKBENCH',
    title: 'What we build',
    body: 'Software, WordPress services, web systems, growth and creative disciplines are organised as connected capabilities, with solutions composed from those divisions.',
    href: '/build',
    action: 'Open the Composer',
  },
  {
    id: 'work',
    index: '03',
    label: 'ARCHIVE',
    title: 'Verified work',
    body: 'The Work archive holds KNOuX product and engineering records. Software claims are tied to repository evidence, with documented limits kept visible.',
    href: '/work',
    action: 'Read the Work archive',
  },
  {
    id: 'method',
    index: '04',
    label: 'SCHEMATIC',
    title: 'How we build',
    body: 'Audit the source, build to the evidence, verify the result, then ship. Claims stop where the available record stops.',
    href: '/engineering',
    action: 'Explore engineering',
  },
  {
    id: 'founder',
    index: '05',
    label: 'SIGNATURE',
    title: 'Founder',
    body: 'Sadek Elgazar — Founder & Software Developer, KNOuX.',
    href: '#about-founder',
    action: 'Meet the founder',
  },
];

export const positions: Record<AnchorId, [number, number, number]> = {
  identity: [0.85, -0.05, -1.7],
  build: [-2.55, -1.2, -1.05],
  work: [3.55, -0.65, -2.8],
  method: [-4.15, 1.15, -4.95],
  founder: [4.15, 1.2, -4.9],
};

export const hitSizes: Record<AnchorId, [number, number, number]> = {
  identity: [2.4, 4.8, 1.2],
  build: [4.0, 2.7, 2.2],
  work: [3.1, 4.1, 1.2],
  method: [2.9, 2.0, 0.7],
  founder: [2.1, 2.8, 0.7],
};

export function anchorPosition(id: AnchorId, mobile: boolean): [number, number, number] {
  const [x, y, z] = positions[id];
  if (!mobile) return [x, y, z];
  return [x * 0.58, y * 0.76, z + 0.2];
}
