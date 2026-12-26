'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { institutionNavigation, primaryNavigation } from '@/data/navigation';
import { mayPrefetch } from '@/data/prefetch';
import { OPEN_EVENT } from '@/components/CommandPalette';
import { SiteLanguagePicker } from '@/components/i18n/SiteLanguage';
import { AwakeningLauncher } from '@/components/awakening/AwakeningLauncher';
import { ReplayFilmButton } from '@/components/identity/ReplayFilmButton';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import { siteDirection } from '@/lib/i18n/languages';
import { track } from '@/lib/analytics';
import { BUILD_ROUTES } from '@/lib/build/routes';

/**
 * Where the divisions give way to the panel. Mirrors the switchover block in
 * `globals.css`; the two must agree or the panel opens with no way to close it.
 */
const PANEL_MAX_WIDTH = '(max-width: 1100px)';

/**
 * Site header.
 *
 * Divisions, not pages. The command palette is the only other persistent
 * affordance, and it opens on Ctrl/Cmd+K, on `/`, and from the labelled
 * button, so search is reachable by pointer, keyboard and discoverability.
 */
export function SiteHeader() {
  const language = useSiteLanguage(), t = (text: string) => translatedSiteCopy(text, language);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const buildRoute = pathname === '/build' || pathname.startsWith('/build/');
  const menuOpen = menu && !buildRoute;
  const authRoute = pathname.startsWith('/login') || pathname.startsWith('/register') || pathname.startsWith('/forgot-password') || pathname.startsWith('/update-password');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const next = window.scrollY > 24;
      setScrolled((current) => current === next ? current : next);
    };
    const onScroll = () => {
      // One read and at most one React update per painted frame. The persistent
      // header must not turn scroll traffic into navigation-wide render work.
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // The mobile panel closes through its own links and on Escape, so it does not
  // need to be synchronised to the pathname from an effect.
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // Rotating or resizing past the switchover hides the trigger that closes the
  // panel, which would otherwise leave an opaque full-viewport panel over the
  // page with the body still scroll-locked and no visible way out. Closing on
  // the crossing releases the lock above through the same state.
  useEffect(() => {
    const panel = window.matchMedia(PANEL_MAX_WIDTH);
    const onChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setMenu(false);
    };
    panel.addEventListener('change', onChange);
    return () => panel.removeEventListener('change', onChange);
  }, []);

  if (buildRoute) return null;

  return (
    <>
      <header lang={language} dir={siteDirection(language)} aria-label={t('Site header')} className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <Link href="/" className="brand" data-k-key="knoux-home">
          <span className="brand-dot" aria-hidden="true" />
          KNOuX
          <span className="brand-end">r</span>{' '}
          <span className="visually-hidden">{t('KNOuX home')}</span>
        </Link>

        <nav className="desktop-nav" aria-label={t('Divisions')}>
          {primaryNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={mayPrefetch(item.href)}
              aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? 'page' : undefined}
              onClick={() => track({ type: 'division_opened', division: item.label, route: item.href })}
            >
              {t(item.label)}
            </Link>
          ))}
        </nav>

        <div className="header-actions"><AwakeningLauncher variant="header" /><SiteLanguagePicker /><ReplayFilmButton />
          {authRoute ? (
            <Link className="header-access header-home" href="/" aria-label={t('Return to KNOuX home')}>
              <svg className="header-home__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M3.5 10.7 12 3.8l8.5 6.9v9.1h-5.7v-5.7H9.2v5.7H3.5z" />
              </svg>
              <span>{t('HOME')}</span>
            </Link>
          ) : (
            <Link className="header-access" href="/account">
              {t('ACCESS')}
            </Link>
          )}
          <button
            className="header-search"
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_EVENT))}
          >
            <span>{t('SEARCH')}</span>
            <kbd>⌘K</kbd>{' '}
            <span className="visually-hidden">{t('Open search')}</span>
          </button>
          <button
            className="mobile-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={`${t(menuOpen ? 'CLOSE' : 'MENU')} — ${t(menuOpen ? 'Close navigation' : 'Open navigation')}`}
            onClick={() => setMenu((value) => !value)}
          >
            {t(menuOpen ? 'CLOSE' : 'MENU')}
            <span aria-hidden="true">{menuOpen ? '×' : '+'}</span>{' '}
            <span className="visually-hidden">{t(menuOpen ? 'Close navigation' : 'Open navigation')}</span>
          </button>
        </div>
      </header>

      {menuOpen ? (
        <nav lang={language} dir={siteDirection(language)} className="mobile-panel" aria-label={t('Site navigation')}>
          <button type="button" className="mobile-panel__search" onClick={() => {
            setMenu(false);
            window.setTimeout(() => window.dispatchEvent(new CustomEvent(OPEN_EVENT)), 0);
          }}>{t('Search the institution')} <span aria-hidden="true">⌘K</span></button>
          <AwakeningLauncher variant="menu" onActivate={() => setMenu(false)} />
          <span className="label" style={{ marginBottom: 18 }}>
            {t('DIVISIONS')}
          </span>
          {primaryNavigation.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenu(false)}>
              <span>{item.code}</span>
              {t(item.label)}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
          <span className="label" style={{ margin: '30px 0 10px' }}>
            {t('INSTITUTION')}
          </span>
          {institutionNavigation.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenu(false)} className="mobile-panel__minor">
              <span>{item.code}</span>
              {t(item.label)}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
          <Link href={BUILD_ROUTES.entry} className="mobile-panel__cta" onClick={() => setMenu(false)}>
            {t('Open the Composer')}
            <span aria-hidden="true">↗</span>
          </Link>
          <Link href={authRoute ? '/' : '/account'} className="mobile-panel__access" onClick={() => setMenu(false)}>
            <span>{authRoute ? '00' : '13'}</span>
            {t(authRoute ? 'Return to KNOuX home' : 'Access your account')}
            <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      ) : null}
    </>
  );
}
