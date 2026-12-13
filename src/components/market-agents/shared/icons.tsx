import type { SVGProps } from 'react';

/**
 * One icon system for the Market + Agents surfaces.
 *
 * The repository does not ship an icon package, so these are hand-drawn on the
 * same 24px grid, 1.5 stroke, round caps and joins. Every name below maps to a
 * deliberate semantic role (the icon table in the design brief); nothing is an
 * emoji and nothing is invented at the call site.
 */
export type MgIconName =
  | 'store'
  | 'compass'
  | 'layout'
  | 'shapes'
  | 'sparkles'
  | 'package'
  | 'download'
  | 'workflow'
  | 'bot'
  | 'play'
  | 'network'
  | 'branch'
  | 'plug'
  | 'cable'
  | 'history'
  | 'terminal'
  | 'shield'
  | 'key'
  | 'activity'
  | 'search'
  | 'sliders'
  | 'settings'
  | 'arrow'
  | 'check'
  | 'lock'
  | 'layers'
  | 'globe'
  | 'palette'
  | 'cube'
  | 'move'
  | 'award'
  | 'user'
  | 'cpu'
  | 'shieldCheck'
  | 'code'
  | 'briefcase'
  | 'megaphone'
  | 'bolt'
  | 'gem';

const paths: Record<MgIconName, React.ReactNode> = {
  store: <><path d="M4 9h16l-1.2 10.2a1.6 1.6 0 0 1-1.6 1.4H6.8a1.6 1.6 0 0 1-1.6-1.4Z" /><path d="M4 9 5.6 4.6A1.6 1.6 0 0 1 7.1 3.5h9.8a1.6 1.6 0 0 1 1.5 1.1L20 9" /><path d="M9 13h6" /></>,
  compass: <><circle cx="12" cy="12" r="8.5" /><path d="m15.2 8.8-1.9 4.5-4.5 1.9 1.9-4.5Z" /></>,
  layout: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M3.5 9.5h17M9.5 9.5v10" /></>,
  shapes: <><circle cx="8" cy="8" r="3.6" /><rect x="12.6" y="12.6" width="7.4" height="7.4" rx="1.6" /><path d="m15.8 3.6 3.6 5.6h-7.2Z" /></>,
  sparkles: <><path d="M12 3.5l1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6-4.6-1.7 4.6-1.7Z" /><path d="M18.5 15.2l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8Z" /></>,
  package: <><path d="m12 3.6 8 4.1v8.6l-8 4.1-8-4.1V7.7Z" /><path d="m4 7.7 8 4.2 8-4.2M12 11.9v8.5" /></>,
  download: <><path d="M12 4v10.5" /><path d="m8.2 10.8 3.8 3.9 3.8-3.9" /><path d="M4.5 19.5h15" /></>,
  workflow: <><rect x="3.5" y="3.5" width="6" height="6" rx="1.6" /><rect x="14.5" y="14.5" width="6" height="6" rx="1.6" /><path d="M9.5 6.5h4.2a3 3 0 0 1 3 3v1.2M17.5 14.5V13a3 3 0 0 0-3-3h-4" /></>,
  bot: <><rect x="4.5" y="7.5" width="15" height="11" rx="3.2" /><path d="M12 7.5V4.2M9 12.4h.01M15 12.4h.01M9.5 15.4h5" /><path d="M4.5 12H2.8M21.2 12h-1.7" /></>,
  play: <path d="M8.5 5.6 18 12l-9.5 6.4Z" />,
  network: <><circle cx="12" cy="5.4" r="2.4" /><circle cx="5.4" cy="18" r="2.4" /><circle cx="18.6" cy="18" r="2.4" /><path d="M10.6 7.4 6.8 15.7M13.4 7.4l3.8 8.3M7.8 18h8.4" /></>,
  branch: <><circle cx="7" cy="5.5" r="2.3" /><circle cx="7" cy="18.5" r="2.3" /><circle cx="17" cy="9.5" r="2.3" /><path d="M7 7.8v8.4M17 11.8c0 2.6-2 3.6-4.2 4.2" /></>,
  plug: <><path d="M9 3.5v4M15 3.5v4" /><path d="M6.5 7.5h11v3.8a5.5 5.5 0 0 1-11 0Z" /><path d="M12 16.8v3.7" /></>,
  cable: <><path d="M3.5 8.5v3a3 3 0 0 0 3 3h11a3 3 0 0 1 3 3v3" /><rect x="2" y="4.2" width="3.6" height="4.3" rx="1.2" /><rect x="18.4" y="15.5" width="3.6" height="4.3" rx="1.2" /></>,
  history: <><path d="M3.8 12a8.2 8.2 0 1 0 2.6-6" /><path d="M3.5 4.5V9h4.5" /><path d="M12 8v4.4l3 1.8" /></>,
  terminal: <><rect x="3.2" y="4.5" width="17.6" height="15" rx="2.4" /><path d="m7.2 9.6 2.6 2.4-2.6 2.4M12.4 14.8h4.4" /></>,
  shield: <path d="M12 3.2 19 6v5.4c0 4.3-3 7-7 9.4-4-2.4-7-5.1-7-9.4V6Z" />,
  key: <><circle cx="8.2" cy="15.8" r="3.6" /><path d="m10.9 13.1 8-8M16.2 4.4l3.2 3.2M14.6 6l2.2 2.2" /></>,
  activity: <path d="M3.5 12h3.6l2.2-6.4 3.4 12.8 2.4-6.4h5.4" />,
  search: <><circle cx="10.8" cy="10.8" r="6.2" /><path d="m15.4 15.4 4.6 4.6" /></>,
  sliders: <><path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9" /><circle cx="15" cy="7.5" r="2" /><circle cx="9" cy="16.5" r="2" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.2M12 18.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" /></>,
  arrow: <><path d="M4.5 12h14" /><path d="m13.2 6.8 5.2 5.2-5.2 5.2" /></>,
  check: <path d="m4.8 12.6 4.4 4.4 10-10.2" />,
  lock: <><rect x="4.8" y="10.4" width="14.4" height="9.6" rx="2.4" /><path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6" /></>,
  layers: <><path d="m12 3.6 8.4 4.3L12 12.2 3.6 7.9Z" /><path d="m3.6 12.4 8.4 4.3 8.4-4.3M3.6 16.6l8.4 4.3 8.4-4.3" /></>,
  globe: <><circle cx="12" cy="12" r="8.4" /><path d="M3.6 12h16.8M12 3.6c2.3 2.3 3.4 5.2 3.4 8.4S14.3 18.1 12 20.4c-2.3-2.3-3.4-5.2-3.4-8.4S9.7 5.9 12 3.6Z" /></>,
  palette: <><path d="M12 3.6c4.8 0 8.4 3.4 8.4 7.6 0 2.6-1.8 4.2-3.8 4.2h-1.9c-1 0-1.8.8-1.8 1.8 0 .5.2.9.5 1.3.3.4.4.8.4 1.2 0 1-.9 1.5-1.8 1.5-4.8 0-8.4-3.8-8.4-8.8S7.2 3.6 12 3.6Z" /><circle cx="8.4" cy="9.4" r="1" /><circle cx="12" cy="7.6" r="1" /><circle cx="15.6" cy="9.4" r="1" /></>,
  cube: <><path d="m12 3.4 8.2 4.2v8.8L12 20.6l-8.2-4.2V7.6Z" /><path d="m4.2 7.9 7.8 4 7.8-4M12 11.9v8.4" /></>,
  move: <><path d="M12 3.6v16.8M3.6 12h16.8" /><path d="m9.4 6.4 2.6-2.8 2.6 2.8M9.4 17.6l2.6 2.8 2.6-2.8M6.4 9.4 3.6 12l2.8 2.6M17.6 9.4 20.4 12l-2.8 2.6" /></>,
  award: <><circle cx="12" cy="9.4" r="5.6" /><path d="m8.6 14.2-1.2 6.2 4.6-2.4 4.6 2.4-1.2-6.2" /></>,
  user: <><circle cx="12" cy="8.4" r="3.8" /><path d="M4.8 20.2c.8-3.6 3.7-5.6 7.2-5.6s6.4 2 7.2 5.6" /></>,
  cpu: <><rect x="6.4" y="6.4" width="11.2" height="11.2" rx="2.2" /><rect x="10.2" y="10.2" width="3.6" height="3.6" rx="1" /><path d="M9.6 3.4v3M14.4 3.4v3M9.6 17.6v3M14.4 17.6v3M3.4 9.6h3M3.4 14.4h3M17.6 9.6h3M17.6 14.4h3" /></>,
  shieldCheck: <><path d="M12 3.2 19 6v5.4c0 4.3-3 7-7 9.4-4-2.4-7-5.1-7-9.4V6Z" /><path d="m8.8 11.8 2.2 2.2 4.2-4.4" /></>,
  code: <><path d="m8.6 8.4-4 3.6 4 3.6M15.4 8.4l4 3.6-4 3.6M13.6 5.6l-3.2 12.8" /></>,
  briefcase: <><rect x="3.2" y="7.6" width="17.6" height="11.8" rx="2.4" /><path d="M9 7.6V6.2A1.8 1.8 0 0 1 10.8 4.4h2.4A1.8 1.8 0 0 1 15 6.2v1.4M3.2 12.6h17.6M10.6 12.6h2.8" /></>,
  megaphone: <><path d="M4 10.4v3.2a1.6 1.6 0 0 0 1.6 1.6h1.8L15 19.4V4.6L7.4 8.8H5.6A1.6 1.6 0 0 0 4 10.4Z" /><path d="M18.2 9.2a4.6 4.6 0 0 1 0 5.6M8.6 15.4l1 4.2" /></>,
  bolt: <path d="M13.6 3.4 6.2 13.2h4.6l-.8 7.4 7.6-9.9h-4.6Z" />,
  gem: <><path d="M7.4 3.8h9.2L21 9l-9 11.4L3 9Z" /><path d="M3 9h18M9.4 3.8 8 9l4 11.4L16 9l-1.4-5.2" /></>,
};

export function MgIcon({ name, size = 18, ...rest }: { name: MgIconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}