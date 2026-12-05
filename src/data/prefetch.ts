/**
 * Which routes may be prefetched.
 *
 * A `<Link>` prefetches the route it points at: the route's shell, its
 * JavaScript and its data, downloaded before anyone clicks. That is a good
 * trade when the shell is small and the visitor is likely to go. It is a bad
 * trade when the shell carries a library or a registry, because the cost is
 * paid by every visitor of every page that links there — not only by the
 * visitor who actually wants it.
 *
 * This institution publishes registries. Its Software page publishes the
 * product registry, its Growth page publishes the channel registry, its Web
 * and Creative pages publish the services registry, its Signal page carries a
 * 3D graph, and the Composer is a workspace in its own right. Those shells
 * are not small, and the header and the footer link to all of them on every
 * route. Carrying them in advance is what made the opening of a page feel
 * like a hang: the browser had parsed and evaluated the whole institution
 * before the visitor could read the page they opened.
 *
 * So the rule is explicit and declared here rather than hidden in a link:
 *
 *   - the footer's index is a reference to the whole institution. It is
 *     reached by scrolling, after the page has settled, and it never
 *     prefetches;
 *   - the header's divisions prefetch only when their shell is small enough
 *     to be worth carrying in advance.
 *
 * Everything else is fetched when it is asked for, which is also the only
 * moment the cost belongs to the person who asked.
 */

/**
 * Routes whose shell is too heavy to carry in advance.
 *
 * Each entry names the reason it is heavy, because a list without reasons is
 * a list that gets emptied by someone who does not know why it was filled.
 */
export const HEAVY_ROUTES: readonly { href: string; because: string }[] = [
  { href: '/signal', because: 'the shell carries the 3D signal graph' },
  { href: '/products', because: 'the shell publishes the software registry' },
  { href: '/wordpress', because: 'the shell publishes the WordPress registry' },
  { href: '/web', because: 'the shell publishes the web systems registry' },
  { href: '/growth', because: 'the shell publishes the growth channels registry' },
  { href: '/creative', because: 'the shell carries the material lab and its canvas' },
  { href: '/solutions', because: 'the shell publishes the solutions registry' },
  { href: '/build', because: 'the shell is the Composer workspace' },
  { href: '/work', because: 'the shell publishes the software case files' },
  { href: '/engineering', because: 'the shell publishes the engineering dossiers' },
];

/**
 * Whether a link to this route may be prefetched.
 *
 * A route is heavy when it is one of the declared heavy routes or lives
 * under one of them: `/products/knoux-one` is the software registry's own
 * dossier and inherits its weight.
 */
export function mayPrefetch(href: string): boolean {
  if (href.startsWith('#')) return false;
  return !HEAVY_ROUTES.some((route) => href === route.href || href.startsWith(`${route.href}/`));
}
