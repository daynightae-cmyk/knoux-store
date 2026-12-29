'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type MouseEvent } from 'react';
import { primaryNavigation } from '@/data/navigation';
import { BUILD_ROUTES } from '@/lib/build/routes';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';

/**
 * 404 — a planet off its orbit (v2 brief).
 *
 * The scene is a single inline SVG: two orbit rings around the headquarters
 * core and one planet that has left the ring. "Restore orbit" brings the
 * planet back over 600ms cubic-bezier(.2,.8,.2,1) and returns to
 * headquarters; with reduced motion the link simply navigates. Every
 * division shortcut is a real primary navigation entry, and nothing on this
 * page prefetches a registry or a 3D surface.
 */

const COPY = {
  en: {
    label: 'SYSTEM / 404',
    title1: 'Off',
    title2: 'orbit.',
    body: 'This route is not in the registry. The orbit is restored from headquarters, where every division, channel and published page is indexed.',
    restore: 'Restore orbit',
    composer: 'Open the Composer',
    shortcuts: 'Division shortcuts',
    scene: 'A planet that has left its orbit around the KNOuX core.',
    caption: 'ORBIT OFFLINE / ROUTE NOT REGISTERED',
  },
  ar: {
    label: 'النظام / 404',
    title1: 'خارج',
    title2: 'المدار.',
    body: 'هذا المسار غير موجود في السجل. يعود المدار من المقر، حيث كل قسم وقناة وصفحة منشورة مفهرسة.',
    restore: 'أعِد المدار',
    composer: 'افتح Composer',
    shortcuts: 'اختصارات الأقسام',
    scene: 'كوكب خرج عن مداره حول نواة KNOuX.',
    caption: 'المدار غير متصل / المسار غير مسجَّل',
  },
  ur: {
    label: 'نظام / 404',
    title1: 'مدار سے',
    title2: 'باہر.',
    body: 'یہ راستہ رجسٹری میں نہیں ہے۔ مدار ہیڈ کوارٹر سے بحال ہوتا ہے، جہاں ہر شعبہ، چینل اور شائع شدہ صفحہ فہرست میں ہے۔',
    restore: 'مدار بحال کریں',
    composer: 'Composer کھولیں',
    shortcuts: 'شعبوں کے شارٹ کٹ',
    scene: 'ایک سیارہ جو KNOuX مرکزے کے مدار سے نکل گیا ہے۔',
    caption: 'مدار آف لائن / راستہ رجسٹرڈ نہیں',
  },
} as const;

export function NotFoundScene() {
  const language = useSiteLanguage();
  const copy = COPY[language];
  const t = (text: string) => translatedSiteCopy(text, language);
  const router = useRouter();
  const [restoring, setRestoring] = useState(false);

  const restore = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    setRestoring(true);
    window.setTimeout(() => router.push('/'), 420);
  };

  return (
    <main className="not-found-wrap not-found-scene" id="main-content" tabIndex={-1} lang={language} dir={language === 'en' ? 'ltr' : 'rtl'}>
      <div className="not-found-grid">
        <div className="not-found-copy">
          <span className="label label--signal">{copy.label}</span>
          <h1>
            {copy.title1}
            <br />
            <em>{copy.title2}</em>
          </h1>
          <p>{copy.body}</p>
          <div className="not-found-actions">
            <Link href="/" className="action action--primary" onClick={restore}>
              {copy.restore}
              <span className="action-arrow" aria-hidden="true">↩</span>
            </Link>
            <Link href={BUILD_ROUTES.entry} className="action" prefetch={false}>
              {copy.composer}
            </Link>
          </div>
        </div>

        <figure className="not-found-orbit" role="img" aria-label={copy.scene} data-restoring={restoring ? 'true' : undefined}>
          <svg viewBox="0 0 340 340" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id="nf-core-light" cx="35%" cy="30%" r="80%">
                <stop offset="0%" stopColor="var(--violet-soft)" stopOpacity="0.85" />
                <stop offset="100%" stopColor="var(--bg-1)" stopOpacity="1" />
              </radialGradient>
            </defs>
            <g className="not-found-orbit__stars">
              <circle cx="38" cy="58" r="1.2" />
              <circle cx="92" cy="26" r="0.9" />
              <circle cx="300" cy="288" r="1.1" />
              <circle cx="56" cy="270" r="1" />
              <circle cx="214" cy="322" r="0.8" />
            </g>
            <g transform="rotate(-16 170 170)">
              <ellipse className="not-found-orbit__ring" cx="170" cy="170" rx="132" ry="84" />
              <ellipse className="not-found-orbit__ring not-found-orbit__ring--inner" cx="170" cy="170" rx="92" ry="56" />
            </g>
            <circle className="not-found-orbit__core-halo" cx="170" cy="170" r="46" />
            <circle className="not-found-orbit__core" cx="170" cy="170" r="24" fill="url(#nf-core-light)" />
            <circle className="not-found-orbit__center" cx="170" cy="170" r="2.4" />
            <path className="not-found-orbit__trail" d="M 294 122 C 312 108 316 92 303 74" />
            <g className="not-found-orbit__planet">
              <circle className="not-found-orbit__halo" cx="300" cy="62" r="30" />
              <circle className="not-found-orbit__body" cx="300" cy="62" r="15" />
              <circle className="not-found-orbit__light" cx="294" cy="56" r="4" />
            </g>
          </svg>
          <figcaption>{copy.caption}</figcaption>
        </figure>
      </div>

      {/* The shortcuts name every division. They are a reference, not a set of
          links the visitor is about to take, and several of them publish a
          registry or carry a 3D graph — so the page that appears when a route
          is wrong must not download the whole institution before it is read. */}
      <nav className="not-found-links" aria-label={copy.shortcuts}>
        {primaryNavigation.map((item) => (
          <Link key={item.href} href={item.href} className="action" prefetch={false}>
            <span className="mono" style={{ color: 'var(--violet)' }}>
              {item.code}
            </span>
            {t(item.label)}
          </Link>
        ))}
      </nav>
    </main>
  );
}
