'use client';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';
import { siteDirection } from '@/lib/i18n/languages';
import Link from 'next/link';
import { divisions } from '@/lib/entities';
import { institutionNavigation, primaryNavigation } from '@/data/navigation';
import { growthChannelIndex } from '@/data/growth-index';
import { TheThread } from '@/components/layout/TheThread';

/**
 * Site footer.
 *
 * The full institution is indexed here rather than in a mega-menu, so every
 * division, channel and institution page is reachable without a pointer.
 *
 * Nothing in the footer prefetches. This index names thirty destinations,
 * and several of them publish a registry or carry a 3D graph: prefetching
 * them would make every page of the site download the whole institution
 * before the visitor had read the page they opened. The visitor reaches the
 * footer by scrolling, after the page has settled, and the route they choose
 * is fetched when they choose it.
 */
export function SiteFooter() {
  const language = useSiteLanguage(), t = (text: string) => translatedSiteCopy(text, language);
  return (
    <footer lang={language} dir={siteDirection(language)} className="site-footer">
      <div className="footer-top shell">
        <p className="eyebrow">{t('The work continues')}</p>
        <Link href="/contact" className="footer-title" prefetch={false}>
          {t("Let's make")}
          <br />
          <em>{t('what comes next.')}</em>
          <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {/* The Thread, laid flat: the same eight-node edge line as the floor
          plan of the institution. One link per wing, current wing lit. */}
      <div className="shell">
        <TheThread variant="floor" />
      </div>

      <div className="footer-index shell">
        <div className="footer-index__col">
          <span className="label">{t('Divisions')}</span>
          <ul>
            {divisions.map((division) => (
              <li key={division.id}>
                <Link href={division.route} prefetch={false}>
                  <span className="mono">{division.index}</span> {t(division.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-index__col">
          <span className="label">{t('Growth channels')}</span>
          <ul>
            {growthChannelIndex.map((channel) => (
              <li key={channel.id}>
                <Link href={`/growth/${channel.slug}`} prefetch={false}>{t(channel.name)}</Link>
              </li>
            ))}
            <li>
              <Link href="/growth" prefetch={false}>{t('Growth overview')}</Link>
            </li>
          </ul>
        </div>
        <div className="footer-index__col">
          <span className="label">{t('WordPress')}</span>
          <ul>
            {primaryNavigation
              .filter((item) => item.href === '/wordpress')
              .map((item) => (
                <li key={item.href}>
                  <Link href="/wordpress" prefetch={false}>{t('Ecosystem overview')}</Link>
                </li>
              ))}
            {['themes', 'plugins', 'blocks', 'starter-sites', 'solutions'].map((slug) => (
              <li key={slug}>
                <Link href={`/wordpress/${slug}`} prefetch={false}>{t(slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-index__col">
          <span className="label">{t('Institution')}</span>
          <ul>
            {institutionNavigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} prefetch={false}>{t(item.label)}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer-bottom shell">
        <Link href="/" className="footer-logo" prefetch={false}>
          KNOuX<span>®</span>
        </Link>
        <nav aria-label={t('Footer navigation')}>
          {primaryNavigation.map((item) => (
            <Link href={item.href} key={item.href} prefetch={false}>
              {t(item.label)}
            </Link>
          ))}
        </nav>
        <span>{t('Engineering digital systems')}</span>
      </div>
    </footer>
  );
}
