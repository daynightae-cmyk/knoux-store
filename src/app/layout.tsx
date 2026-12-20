import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CommandPalette } from '@/components/CommandPalette';
import { DocumentCenter } from '@/components/documents/DocumentCenter';
import { RevealObserver } from '@/components/blocks';
import { SentinelGuideLauncher } from '@/components/identity/SentinelGuideLauncher';
import { KnouxSplash } from '@/components/identity/KnouxSplash';
import { sentinelRegistry } from '@/components/identity/sentinel-registry';
import { SiteLanguageDocument } from '@/components/i18n/SiteLanguage';
import { StoreStarfield } from '@/components/identity/StoreStarfield';
import { StoreStarfieldProvider } from '@/components/identity/StoreStarfieldProvider';
import { AmbientDirector } from '@/components/identity/AmbientDirector';
import { KNOUXSignatureTransition } from '@/components/navigation/KNOUXSignatureTransition';
import { motionTokens } from '@/lib/motion';
import './globals.css';
import './visual-system-v2.css';
import './visual-system-v3.css';
import './ambient.css';

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
  preload: true,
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
    <html lang="ar" dir="rtl" className={arabic.variable} data-ambient="calm" suppressHydrationWarning>
      <body style={motionTokens() as React.CSSProperties}>
        {/* Arms the Sentinel splash before the first paint, for the same reason
            the Build arrival arms itself in build/layout.tsx: if the opening
            waited for hydration the platform would paint, then get covered.
            It arms only a fresh non-/build arrival (Build keeps its own KNOUX
            arrival, so the two openings never stack), never a reduced-motion
            host, and never twice in a tab. KnouxSplash stays display:none
            without this attribute. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{
var path=window.location.pathname.replace(/\\/+$/,'');
if(path==='/build'||path.indexOf('/build/')===0)return;
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
if(window.sessionStorage.getItem('knoux-site-splash'))return;
document.documentElement.dataset.siteSplash='armed';
}catch(e){}})();` }} />
        <StoreStarfieldProvider>
        <KnouxSplash />
        <StoreStarfield />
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
        <KNOUXSignatureTransition />
        <CommandPalette />
        <DocumentCenter />
        <SentinelGuideLauncher registry={sentinelRegistry()} />
        {process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'production' && <Analytics />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        </StoreStarfieldProvider>
      </body>
    </html>
  );
}
