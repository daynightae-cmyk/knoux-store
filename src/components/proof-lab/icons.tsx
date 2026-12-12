import type { SVGProps } from 'react';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  size?: number;
};

function base({ size = 24, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: 'false' as const,
    ...props,
  };
}

export function FlaskIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="M9 3h6" />
      <path d="M10 3v5.8L4.9 17.4A2.1 2.1 0 0 0 6.7 20.6h10.6a2.1 2.1 0 0 0 1.8-3.2L14 8.8V3" />
      <path d="M7.2 15h9.6" />
      <circle cx="10.3" cy="17.4" r=".7" fill="currentColor" stroke="none" />
      <circle cx="13.7" cy="18.1" r=".5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ShieldCheckIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="M12 3 5 6v5.1c0 4.2 2.9 8 7 9.4 4.1-1.4 7-5.2 7-9.4V6l-7-3Z" />
      <path d="m8.7 11.8 2.2 2.2 4.4-4.5" />
    </svg>
  );
}

export function ScalesIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="M12 4v16" />
      <path d="M8.5 20h7" />
      <path d="M5 7h14" />
      <path d="m5 7-2.4 5.2a2.6 2.6 0 0 0 4.8 0L5 7Z" />
      <path d="m19 7-2.4 5.2a2.6 2.6 0 0 0 4.8 0L19 7Z" />
      <circle cx="12" cy="5.5" r=".8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ChartIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="M4 20h16" />
      <path d="M7 20v-5" />
      <path d="M12 20V9" />
      <path d="M17 20V4" />
      <path d="m5.5 11 4-3.2 3.5 1.7L18.5 4" />
    </svg>
  );
}

export function DocumentIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="M6 3h8l4 4v14H6V3Z" />
      <path d="M14 3v4h4" />
      <path d="M9 11h6" />
      <path d="M9 14.5h6" />
      <path d="M9 18h4" />
    </svg>
  );
}

export function CubeIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="m4 7.5 8 4.5 8-4.5" />
      <path d="M12 12v9" />
    </svg>
  );
}

export function PassportIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <circle cx="12" cy="10" r="2.6" />
      <path d="M8.5 16.5c.8-1.4 2-2.1 3.5-2.1s2.7.7 3.5 2.1" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="M4 12h15" />
      <path d="m14 7 5 5-5 5" />
    </svg>
  );
}

export function PlusIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function CheckIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="m5 12.5 4.2 4.2L19 7" />
    </svg>
  );
}

export function ClockIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </svg>
  );
}

export function KeyIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 8-8" />
      <path d="m16 7 2 2" />
      <path d="m19 4 2 2" />
    </svg>
  );
}

export function EngineIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <rect x="4" y="7" width="16" height="10" rx="2" />
      <path d="M8 7V4" />
      <path d="M16 7V4" />
      <path d="M8 17v3" />
      <path d="M16 17v3" />
      <path d="M7.5 11h2" />
      <path d="M7.5 13.5h2" />
      <circle cx="15.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedEvidenceIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="M9.5 14.5 14.5 9.5" />
      <path d="M7.2 17.8a3.9 3.9 0 0 1 0-5.5l2.1-2.1a3.9 3.9 0 0 1 5.5 0" />
      <path d="M16.8 6.2a3.9 3.9 0 0 1 0 5.5l-2.1 2.1a3.9 3.9 0 0 1-5.5 0" />
    </svg>
  );
}

export function XMarkIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </svg>
  );
}

export function VerifiedBadgeIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base({ size, ...props })}>
      <path d="m12 3 2.2 1.6 2.7-.1 1 2.5 2.2 1.6-.7 2.6.7 2.6-2.2 1.6-1 2.5-2.7-.1L12 21l-2.2-1.6-2.7.1-1-2.5L3.9 15l.7-2.6-.7-2.6 2.2-1.6 1-2.5 2.7.1L12 3Z" />
      <path d="m8.8 12.2 2.1 2.1 4.3-4.4" />
    </svg>
  );
}

export function GoogleMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#EA4335" d="M23.49 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.45a5.5 5.5 0 0 1-2.39 3.62v3h3.86c2.26-2.09 3.57-5.17 3.57-8.8z" />
      <path fill="#4285F4" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.28a12 12 0 0 0 0 10.74l3.99-3.09z" />
      <path fill="#34A853" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l3.99 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  );
}

export function GitHubMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.03c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.62-2.8 5.64-5.48 5.94.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 24 12.5C24 5.87 18.63.5 12 .5z"
      />
    </svg>
  );
}
