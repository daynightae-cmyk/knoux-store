import { redirect } from 'next/navigation';

/**
 * Legacy entry for the Provider catalog.
 *
 * The query string is forwarded so client-side flags survive the hop
 * (`/build/ai/providers?splash=off` -> `/build/providers?splash=off`); without
 * it the intro host could not see `?splash=off` after the redirect.
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else if (typeof value === 'string') query.append(key, value);
  }
  const qs = query.toString();
  redirect(qs ? `/build/providers?${qs}` : '/build/providers');
}
