import type { Metadata } from 'next';
import { formatBrandedTitle, normalizePageTitle } from './metadata';

/** Product legal/support pages use a plain title; root layout appends "— KNOuX". */
export function kxVpnMetadata(title: string, description: string, path: string): Metadata {
  const url = 'https://knoux.store' + path;
  const base = normalizePageTitle(title);
  const branded = formatBrandedTitle(title);
  return {
    title: base || { absolute: 'KNOuX' },
    description,
    alternates: { canonical: url },
    openGraph: {
      title: branded,
      description,
      url,
      siteName: 'KNOuX',
      type: 'website',
      images: [{ url: 'https://knoux.store/og.jpg', width: 600, height: 600, alt: 'KNOuX brand mark' }],
    },
    twitter: { card: 'summary_large_image', title: branded, description, images: ['https://knoux.store/og.jpg'] },
  };
}
