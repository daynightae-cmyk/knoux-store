import Link from 'next/link';
import { primaryNavigation } from '@/data/navigation';
import { mayPrefetch } from '@/data/prefetch';

export default function NotFound() {
  return (
    <main className="not-found-wrap" id="main-content" tabIndex={-1}>
      <span className="label label--signal">SYSTEM / 404</span>
      <h1>
        Not in the
        <br />
        <em>registry.</em>
      </h1>
      <p>
        That route does not exist. The command palette searches everything this site publishes, so it is usually
        faster than guessing at a URL.
      </p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link href="/" className="action action--primary">
          Headquarters
          <span className="action-arrow" aria-hidden="true">↗</span>
        </Link>
        <Link href="/build" className="action" prefetch={false}>
          Composer
        </Link>
      </div>
      {/* The shortcuts name every division. They are a reference, not a set of
          links the visitor is about to take, and several of them publish a
          registry or carry a 3D graph — so the page that appears when a route
          is wrong must not download the whole institution before it is read. */}
      <nav className="not-found-links" aria-label="Division shortcuts">
        {primaryNavigation.map((item) => (
          <Link key={item.href} href={item.href} className="action" prefetch={mayPrefetch(item.href)}>
            <span className="mono" style={{ color: 'var(--violet)' }}>
              {item.code}
            </span>
            {item.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
