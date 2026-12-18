export type KnouxColorToken =
  | '--bg-0' | '--bg-1' | '--bg-2'
  | '--glass' | '--line' | '--line-strong'
  | '--text-1' | '--text-2' | '--text-3'
  | '--brand' | '--cyan' | '--gold' | '--ok' | '--warn' | '--err';

type Rgba = [red: number, green: number, blue: number, alpha: number];

function parseChannel(value: string): number {
  const number = Number.parseFloat(value);
  return Math.round(value.trim().endsWith('%') ? number * 2.55 : number);
}

function parseCssColor(value: string): Rgba | null {
  const normalized = value.trim();
  const hex = normalized.match(/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i)?.[1];
  if (hex) {
    const expanded = hex.length <= 4 ? [...hex].map((channel) => channel + channel).join('') : hex;
    return [
      Number.parseInt(expanded.slice(0, 2), 16),
      Number.parseInt(expanded.slice(2, 4), 16),
      Number.parseInt(expanded.slice(4, 6), 16),
      expanded.length === 8 ? Number.parseInt(expanded.slice(6, 8), 16) / 255 : 1,
    ];
  }
  const match = normalized.match(/^rgba?\((.*)\)$/i);
  if (!match) return null;
  const body = match[1].trim();
  const parts = body.includes(',')
    ? body.split(/\s*,\s*|\s*\/\s*/)
    : body.replace('/', ' ').split(/\s+/);
  if (parts.length < 3) return null;
  const channels = parts.slice(0, 3).map(parseChannel);
  if (channels.some(channel => !Number.isFinite(channel))) return null;
  const alphaValue = parts[3]?.trim();
  const parsedAlpha = alphaValue === undefined
    ? 1
    : Number.parseFloat(alphaValue) / (alphaValue.endsWith('%') ? 100 : 1);
  return [
    Math.max(0, Math.min(255, channels[0])),
    Math.max(0, Math.min(255, channels[1])),
    Math.max(0, Math.min(255, channels[2])),
    Number.isFinite(parsedAlpha) ? Math.max(0, Math.min(1, parsedAlpha)) : 1,
  ];
}

function readToken(token: KnouxColorToken): string {
  if (typeof document === 'undefined') return '';
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
}

/** Apply alpha after a token has been resolved; useful for cached Canvas gradients. */
export function withKnouxAlpha(value: string, alpha = 1): string {
  const rgba = parseCssColor(value);
  if (!rgba) return value;
  const resolvedAlpha = Math.max(0, Math.min(1, rgba[3] * alpha));
  const channels = `${rgba[0]}, ${rgba[1]}, ${rgba[2]}`;
  return resolvedAlpha >= 1 ? `rgb(${channels})` : `rgba(${channels}, ${resolvedAlpha})`;
}

/** Resolve a canonical CSS token for Canvas, Three.js, xterm, or another non-CSS runtime. */
export function readKnouxColor(token: KnouxColorToken, alpha = 1): string {
  const value = readToken(token);
  return value ? withKnouxAlpha(value, alpha) : 'transparent';
}

/** Resolve RGB channels once when initializing a particle system, not inside its frame loop. */
export function readKnouxRgb(token: KnouxColorToken): [number, number, number] {
  const rgba = parseCssColor(readToken(token));
  return rgba ? [rgba[0], rgba[1], rgba[2]] : [0, 0, 0];
}
