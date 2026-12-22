import { redirect } from 'next/navigation';

/** Legacy AI entry: forwards the query string (e.g. `?splash=off`) to the Provider catalog hop. */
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
  redirect(qs ? `/build/ai/providers?${qs}` : '/build/ai/providers');
}
