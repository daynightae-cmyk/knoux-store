'use client';

import type { ReactNode } from 'react';
import { BUILD_ROUTES } from '@/lib/build/routes';
import { R3Shell } from '../r3/R3Shell';

/** The numbered Arabic-first destination registry remains the navigation
    authority. R3Shell renders it unchanged on every Build destination. */
export const DEV_DESTINATIONS = [
  { label: 'Getting Started', ar: 'البداية', href: BUILD_ROUTES.entry, code: '01', icon: '▣' },
  { label: 'Engineering', ar: 'الهندسة', href: BUILD_ROUTES.engineering, code: '02', icon: '◈' },
  { label: 'Pipeline', ar: 'البايبلاين', href: BUILD_ROUTES.pipeline, code: '03', icon: '⌁' },
  { label: 'Apps', ar: 'التطبيقات', href: BUILD_ROUTES.apps, code: '04', icon: '⬡' },
  { label: 'Services', ar: 'الخدمات', href: BUILD_ROUTES.services, code: '05', icon: '⌘' },
  { label: 'Deployments', ar: 'النشر', href: BUILD_ROUTES.deployments, code: '06', icon: '◉' },
  { label: 'Docs & Knowledge', ar: 'الوثائق والمعرفة', href: BUILD_ROUTES.docs, code: '07', icon: '▤' },
  { label: 'Terminal', ar: 'الطرفية', href: BUILD_ROUTES.terminal, code: '08', icon: '▸' },
  { label: 'PowerShell', ar: 'باورشل', href: BUILD_ROUTES.powershell, code: '09', icon: '▷' },
  { label: 'Providers', ar: 'المزودون', href: BUILD_ROUTES.providers, code: '10', icon: '✣' },
  { label: 'Free AI Universe', ar: 'كون الذكاء الحر', href: BUILD_ROUTES.freeAiUniverse, code: '11', icon: '◉' },
  { label: 'Models', ar: 'النماذج', href: BUILD_ROUTES.models, code: '12', icon: '◈' },
  { label: 'Model Routing', ar: 'توجيه النماذج', href: BUILD_ROUTES.modelRouting, code: '13', icon: '⧉' },
  { label: 'Proof Lab', ar: 'مختبر الإثبات', href: BUILD_ROUTES.proofLab, code: '14', icon: '⚗' },
  { label: 'Settings', ar: 'الإعدادات', href: BUILD_ROUTES.settings, code: '15', icon: '⚙' },
  { label: 'Market', ar: 'السوق', href: BUILD_ROUTES.market, code: '16', icon: '⬢' },
  { label: 'Agents', ar: 'الوكلاء', href: BUILD_ROUTES.agents, code: '17', icon: '⟁' },
] as const;

/** The 17 destinations read as four collapsible groups, so the rail stays calm
    and the PROJECTS corner never gets overlapped by an overflowing flat list. */
export const DEV_NAV_GROUPS = [
  { label: 'Workspace', ar: 'مساحة العمل', items: DEV_DESTINATIONS.slice(0, 4) },
  { label: 'Ship & Run', ar: 'التشغيل', items: DEV_DESTINATIONS.slice(4, 9) },
  { label: 'AI Universe', ar: 'كون الذكاء', items: DEV_DESTINATIONS.slice(9, 14) },
  { label: 'Platform', ar: 'المنصة', items: DEV_DESTINATIONS.slice(14) },
] as const;

/** A destination stays active for its real nested workspace routes. */
export function isDestinationActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (href === '/build/proof-lab') return pathname.startsWith('/build/proof-lab/');
  if (href === '/build/market') return pathname.startsWith('/build/market/');
  if (href === '/build/agents') return pathname.startsWith('/build/agents/');
  return false;
}

/** Shared mobile drawer focus contract, retained for the canonical shell. */
export function armNavFocusTrap(rail: HTMLElement | null, toggle: HTMLButtonElement | null, onClose: () => void): () => void {
  const controls = () => Array.from(rail?.querySelectorAll<HTMLElement>('a, button:not(:disabled), summary') ?? []);
  controls()[0]?.focus();
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') { onClose(); event.preventDefault(); return; }
    if (event.key !== 'Tab') return;
    const items = controls();
    const first = items[0];
    const last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) { last?.focus(); event.preventDefault(); }
    else if (!event.shiftKey && document.activeElement === last) { first?.focus(); event.preventDefault(); }
  };
  const onResize = () => { if (window.innerWidth > 1024) onClose(); };
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); toggle?.focus(); };
}

export type ShellProjectLink = { id: string; slug: string; name: string };

/** One BuildPageShell contract: the measured R3 frame now owns every route. */
export function DevWorkspaceShell({ children, projects = [], registryCount }: {
  children: ReactNode;
  projects?: readonly ShellProjectLink[];
  registryCount?: number;
}) {
  return <R3Shell projects={projects} registryCount={registryCount}>{children}</R3Shell>;
}
