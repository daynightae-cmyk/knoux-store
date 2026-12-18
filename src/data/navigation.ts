import { divisions, type DivisionId } from '@/lib/entities';
import type { CapabilityDivisionId } from '@/data/capabilities';
import { BUILD_ROUTES } from '@/lib/build/routes';

/**
 * Site navigation.
 *
 * The header carries divisions, not pages. Long tails live behind their
 * division and are reachable from the command palette, the division subrail
 * and the sitemap. Keeping the top level short is what stops the site
 * presenting as a storefront with a mega-menu.
 *
 * This module is the part of the navigation a browser may hold. It is
 * literals: two lists and a matrix axis. Nothing here reads a catalogue, so
 * the header and the footer — which are on every route — do not make a
 * visitor download the services catalogue, the signal routes or the growth
 * areas in order to draw a row of links.
 *
 * The division subrails and the breadcrumb resolver need the catalogues,
 * because they list the systems and disciplines that exist. They live in
 * `data/navigation-index`, which is read on the server.
 */

export type NavItem = { label: string; href: string; code: string };

export const primaryNavigation: readonly NavItem[] = [
  { label: 'Signal', href: '/signal', code: 'SG' },
  { label: 'Software', href: '/products', code: '01' },
  { label: 'WordPress', href: '/wordpress', code: '02' },
  { label: 'Web', href: '/web', code: '03' },
  { label: 'Growth', href: '/growth', code: '04' },
  { label: 'Creative', href: '/creative', code: '05' },
  { label: 'Solutions', href: '/solutions', code: '06' },
  { label: 'Build', href: BUILD_ROUTES.entry, code: '07' },
];

export const institutionNavigation: readonly NavItem[] = [
  { label: 'Labs', href: '/labs', code: '08' },
  { label: 'Work', href: '/work', code: '09' },
  { label: 'Engineering', href: '/engineering', code: '10' },
  { label: 'About', href: '/about', code: '11' },
  { label: 'Contact', href: '/contact', code: '12' },
];

/** Capability matrix axes, shared by /web and /creative. */
export const capabilityMatrixDivisions: ReadonlyArray<{ id: CapabilityDivisionId; label: string }> = [
  { id: 'software', label: 'Software' },
  { id: 'wordpress', label: 'WordPress' },
  { id: 'web', label: 'Web' },
  { id: 'growth', label: 'Growth' },
  { id: 'creative', label: 'Creative' },
];

export { divisions };
export type { DivisionId };
