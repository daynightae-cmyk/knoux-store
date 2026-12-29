'use client';

import { useSiteLanguage } from '@/lib/i18n/use-language';
import { translatedSiteCopy } from '@/lib/i18n/site-copy';

/**
 * Inline translated copy for server components.
 *
 * Server pages cannot read the visitor's stored language, so headings that
 * used to be hard-coded English stayed English inside the Arabic and Urdu
 * interfaces. Wrapping the sentence in this client leaf resolves it through
 * the existing site-copy catalogue instead of shipping a second dictionary.
 * Missing keys fall back to the English source exactly like every other
 * translatedSiteCopy caller.
 */
export function SiteText({ en }: { en: string }) {
  const language = useSiteLanguage();
  return <>{translatedSiteCopy(en, language)}</>;
}
