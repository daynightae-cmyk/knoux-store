import type { Metadata } from 'next';

const origin = 'https://knoux.store';

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    /**
     * The title as named, without the brand.
     *
     * The root layout already declares `template: '%s — KNOuX'`, so naming the
     * brand here applied it twice and every route using this helper shipped a
     * `<title>` ending in `— KNOuX — KNOuX`. The template is the one place that
     * owns the suffix; `absolute` is for the one title that *is* the brand,
     * where the template must be skipped rather than satisfied.
     */
    title: title === 'KNOuX' ? { absolute: title } : title,
    description,
    alternates: { canonical: `${origin}${path}` },
    openGraph: { title, description, url: `${origin}${path}`, siteName: 'KNOuX', type: 'website', images: [{ url: `${origin}/og.jpg`, width: 600, height: 600, alt: 'KNOuX particle mark' }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${origin}/og.jpg`] },
  };
}
