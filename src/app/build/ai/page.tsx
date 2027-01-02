import { redirect } from 'next/navigation';

/**
 * Legacy AI entry: forwards the query string (e.g. `?splash=off`) straight to
 * the Provider observatory. The former hop through `/build/ai/providers` was a
 * second redirect behind this one; both hops kept the query, but a visitor and
 * the R3 sidebar paid two round trips for one destination.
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
