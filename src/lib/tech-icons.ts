import logosJson from '@iconify-json/logos/icons.json';
import simpleIconsJson from '@iconify-json/simple-icons/icons.json';

/**
 * Real technology marks for the audited stacks.
 *
 * Sources are the two offline Iconify collections already in the dependency
 * tree (@iconify-json/logos, @iconify-json/simple-icons) — official vendor
 * marks, never drawn by hand and never emoji. This module is server-only:
 * the page resolves the tiny icon bodies it needs and hands them down as
 * props, so the multi-megabyte collections never reach the client bundle.
 *
 * A technology without an official mark (WASAPI, Zustand) simply renders as
 * text — nothing is invented for it.
 */

type IconBody = { body: string; width?: number; height?: number };

const collections = {
  logos: logosJson.icons as Record<string, IconBody>,
  simple: simpleIconsJson.icons as Record<string, IconBody>,
};

const TECH_ICONS: Record<string, { collection: keyof typeof collections; icon: string }> = {
  react: { collection: 'logos', icon: 'react' },
  typescript: { collection: 'logos', icon: 'typescript' },
  vite: { collection: 'logos', icon: 'vite' },
  rust: { collection: 'logos', icon: 'rust' },
  tauri: { collection: 'logos', icon: 'tauri' },
  electron: { collection: 'logos', icon: 'electron' },
  express: { collection: 'logos', icon: 'express' },
  zod: { collection: 'logos', icon: 'zod' },
  vitest: { collection: 'logos', icon: 'vitest' },
  playwright: { collection: 'logos', icon: 'playwright' },
  ffmpeg: { collection: 'logos', icon: 'ffmpeg' },
  dotnet: { collection: 'logos', icon: 'dotnet' },
  framer: { collection: 'logos', icon: 'framer' },
  powershell: { collection: 'simple', icon: 'powershell' },
  nsis: { collection: 'simple', icon: 'nsis' },
};

const ALIASES: Record<string, string> = {
  'tauri 2': 'tauri',
  'ffmpeg static': 'ffmpeg',
  ffprobe: 'ffmpeg',
  '.net': 'dotnet',
  'framer motion': 'framer',
};

/** "Electron 43.4.1" → "electron"; "React 18" → "react". */
function techKey(technology: string): string {
  const clean = technology.toLowerCase().replace(/\s+v?\d+(\.\d+)*$/u, '').trim();
  return ALIASES[clean] ?? clean;
}

export type StackIcon = { name: string; label: string; body: string; width: number; height: number };

/** The official marks for a product's stated stack, in the record's own order. */
export function stackIconsFor(technologies: readonly string[]): StackIcon[] {
  const icons: StackIcon[] = [];
  const seen = new Set<string>();
  for (const technology of technologies) {
    const mapped = TECH_ICONS[techKey(technology)];
    if (!mapped || seen.has(mapped.icon)) continue;
    const icon: IconBody | undefined = collections[mapped.collection][mapped.icon];
    if (!icon) continue;
    seen.add(mapped.icon);
    icons.push({
      name: mapped.icon,
      label: technology,
      body: icon.body,
      width: icon.width ?? 24,
      height: icon.height ?? 24,
    });
  }
  return icons;
}
