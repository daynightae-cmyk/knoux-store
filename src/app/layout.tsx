import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic, Alexandria, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CommandPalette } from '@/components/CommandPalette';
import { DocumentCenter } from '@/components/documents/DocumentCenter';
import { RevealObserver } from '@/components/blocks';
import { KnouxMascotRoot } from '@/components/mascot/KnouxMascotRoot';
import { KnouxIntroV3 } from '@/components/identity/KnouxIntroV3';
import { SiteLanguageDocument } from '@/components/i18n/SiteLanguage';
import { StoreStarfield } from '@/components/identity/StoreStarfield';
import { StoreStarfieldProvider } from '@/components/identity/StoreStarfieldProvider';
import { TheThread } from '@/components/layout/TheThread';
import { UnifiedKOSmos } from '@/components/cosmic/UnifiedKOSmos';
import { AmbientDirector } from '@/components/identity/AmbientDirector';
import { KNOUXSignatureTransition } from '@/components/navigation/KNOUXSignatureTransition';
import { ViewTransitions } from '@/components/navigation/ViewTransitions';
import { WorldGate } from '@/components/worlds/WorldGate';
import { motionTokens } from '@/lib/motion';
import './globals.css';
import './visual-system-v2.css';
import './visual-system-v3.css';
import './ambient.css';
import './unified-cosmos.css';
import './typography-v3.css';
import './view-transitions.css';

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
  preload: true,
});

/**
 * Display pairing (owner brief 2026-12-27): body copy stays on IBM Plex Sans
 * Arabic for long Arabic reading; headlines take Space Grotesk for Latin and
 * Alexandria for Arabic, both geometric and modern, and technical readouts
 * move to JetBrains Mono so status lines and telemetry read like instrument
 * type instead of falling back to the OS mono face.
 */
const displayLatin = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-grotesk',
  display: 'swap',
  preload: true,
});

const displayArabic = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-alexandria',
  display: 'swap',
  preload: false,
});

const codeMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
  preload: false,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#08090a',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://knoux.store'),
  title: { default: 'KNOuX — Engineering Digital Systems', template: '%s — KNOuX' },
  description:
    'KNOuX is a digital headquarters: software products, a WordPress ecosystem, web engineering, growth systems and creative work, composed into solutions.',
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://knoux.store' },
};

// Only verifiable facts: the institution's name, canonical URL and description.
// No invented awards, staff counts, locations, customers or claims.
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'KNOuX',
  url: 'https://knoux.store',
  description:
    'KNOuX is a digital headquarters: software products, a WordPress ecosystem, web engineering, growth systems and creative work, composed into solutions.',
  sameAs: ['https://github.com/daynightae-cmyk'],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // `suppressHydrationWarning` is for the root element only, and only because
    // of two deliberate things: the arrival chamber arms itself with an inline
    // script that sets `data-chamber="armed"` on <html> before the first paint,
    // so the rise can never flash an unstyled form; and the ambient governor
    // rewrites `data-ambient` on <html> as soon as it has measured the host.
    // React did not render those attributes and reports them as a mismatch on
    // every route. The flag suppresses attribute differences on this element
    // alone; content mismatches anywhere in the tree are still reported.
    //
    // `data-ambient="calm"` ships in the markup on purpose: the opening is
    // never held hostage by an effect the host has not paid for yet. The
    // governor promotes it once the frame rate has been measured.
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${displayLatin.variable} ${displayArabic.variable} ${codeMono.variable}`} data-ambient="calm" suppressHydrationWarning>
      <body style={motionTokens() as React.CSSProperties}>
        <StoreStarfieldProvider>
        {/* KNOuX Living Identity (V3) — the single prebuilt runtime bundle is
            loaded on the client and mounted once into a plain #knoux-intro child
            of <body>. First visit plays the full film; returning visitors go
            straight Home and the header offers "Replay film"; ?splash=off
            bypasses it entirely. */}
        <KnouxIntroV3 />
        <StoreStarfield />
        {/* One living sky for every public route (owner directive 2026-12-25).
            The root StoreStarfield hides itself where this mounts (the existing
            body:has(.dev-cosmic-field) rule); Build and WordPress keep their own
            shells and are excluded inside the component. */}
        <UnifiedKOSmos />
        <TheThread />
        <AmbientDirector />
        <RevealObserver />
        {/* Reconciles <html lang>/<html dir> with the stored preference and
            renders the localized skip link. Arabic is the server and first-visit
            default, matching the attributes above before any script runs.
            SiteLanguageDocument renders the skip link, so the static anchor from
            the visual-system merge is intentionally absent to avoid duplicates. */}
        <SiteLanguageDocument />
        <SiteHeader />
        {children}
        <SiteFooter />
        <ViewTransitions />
        <KNOUXSignatureTransition />
        {/* The crossing gate between worlds (Worlds brief §5): a short,
            skippable veil carrying the next world's colour and word. It never
            plays on first load and never intercepts pointer input. */}
        <WorldGate />
        <CommandPalette />
        <DocumentCenter />
        {/* KNOUX — the one mascot of the platform (owner directive
            2026-12-31): one golden robot, one persona voice, mounted once. It
            steps aside on the Build workspace, where the same character is
            mounted by the shell with the real generation facts. */}
        <KnouxMascotRoot />
        {process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'production' && <Analytics />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        </StoreStarfieldProvider>
      </body>
    </html>
  );
}
