'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DevEmpty, DevPanel } from './DevUI';
import { BuildStage } from './BuildStage';
import { DocsMarkdown } from './DocsMarkdown';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { useBuildSession } from '../workspace/BuildSession';
import styles from './operational-v3.module.css';
import reader from './docs-reader.module.css';

const DOCS = [
  { label: 'Integration setup', path: 'docs/build/INTEGRATION_SETUP.md', group: 'SETUP' },
  { label: 'Interaction matrix', path: 'docs/build/BUILD_INTERACTION_MATRIX.md', group: 'EVIDENCE' },
  { label: 'Project README', path: 'README.md', group: 'PROJECT' },
  { label: 'KNOuX DEV reference map', path: 'references/dev/REFERENCE_MAP.md', group: 'DEV WORKSPACE' },
  { label: 'Build OS architecture', path: 'references/build/KNOuX_BUILD_OS_ARCHITECTURE.md', group: 'BUILD OS' },
  { label: 'Build OS capability matrix', path: 'references/build/KNOuX_BUILD_OS_CAPABILITY_MATRIX.md', group: 'BUILD OS' },
  { label: 'Build OS verification', path: 'references/build/KNOuX_BUILD_OS_VERIFICATION.md', group: 'BUILD OS' },
  { label: 'Reference implementation audit', path: 'references/REFERENCE_IMPLEMENTATION_AUDIT.md', group: 'EVIDENCE' },
  { label: 'QA closure', path: 'references/QA_CLOSURE.md', group: 'EVIDENCE' },
];

function groupsOf(list: readonly { group: string }[]) {
  const counts = new Map<string, number>();
  for (const entry of list) counts.set(entry.group, (counts.get(entry.group) ?? 0) + 1);
  return [...counts.entries()].map(([label, count]) => ({ label, count }));
}

export function DocsPage() {  const { state } = useBuildWorkspace();
  const session = useBuildSession();
  const canReadDocs = session.authenticated || session.canRead;
  const docs = state.snapshot ? state.snapshot.files.filter((file) => file.path.endsWith('.md') && /^(README\.md|AGENTS\.md|docs\/|references\/)/.test(file.path)).map((file) => ({ label: file.path, path: file.path, group: 'PROJECT FILE' })) : DOCS;
  const params = useSearchParams();
  const requested = params.get('file');
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [result, setResult] = useState<{ path: string; project: string | null; content?: string; error?: string; status?: number } | null>(null);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string | null>(null);
  const [mode, setMode] = useState<'reader' | 'source'>('reader');
  const selected = docs.find((doc) => doc.path === selectedPath) ?? docs.find((doc) => doc.path === requested) ?? docs[0] ?? DOCS[0];
  const fetched = result?.path === selected.path && result.project === state.projectRef ? result : null;
  /* Without a readable session the guard would answer 401. Show the same
     account-required notice the 401 path showed, without firing the read. */
  const document = fetched ?? (canReadDocs ? null : { path: selected.path, project: state.projectRef, error: 'Authentication required', status: 401 });
  // The index is a real map of what this surface can open: groups come from
  // the entries themselves, and each pill carries its true count. Selecting a
  // pill narrows the list; it never invents a document or a reading state.
  const groups = groupsOf(docs);
  const matching = docs.filter((doc) => (!group || doc.group === group) && `${doc.label} ${doc.path}`.toLowerCase().includes(query.trim().toLowerCase()));
  const documentPaths = new Set(docs.map((doc) => doc.path));
  const sourceRevision = state.projectRef ? null : state.git?.headSha;
  // Where the index came from. A built-in reference index is a fallback, and
  // a fallback that is not labelled reads like the project's own contents.
  const indexSource = state.snapshot
    ? { label: 'PROJECT FILE INDEX', detail: 'Indexed from the workspace snapshot read for this project.' }
    : { label: 'BUILT-IN REFERENCE INDEX', detail: 'The workspace file list has not been read, so the built-in reference index is shown instead.' };

  function selectDocument(path: string) {
    setSelectedPath(path);
    const url = new URL(window.location.href);
    url.searchParams.set('file', path);
    url.hash = '';
    window.history.replaceState(window.history.state, '', url);
  }
  useEffect(() => {
    if (!canReadDocs) return;
    const request = new AbortController();
    const timeout = AbortSignal.timeout(25_000);
    void fetch(`/api/build/file?path=${encodeURIComponent(selected.path)}${state.projectRef ? '&project=' + encodeURIComponent(state.projectRef) : ''}`, { cache: 'no-store', signal: AbortSignal.any([request.signal, timeout]) }).then(async (response) => {
      if (!response.ok) {
        const failure = Object.assign(new Error(`Document unavailable (${response.status})`), { status: response.status });
        throw failure;
      }
      return response.json() as Promise<{ content: string }>;
    }).then((file) => {
      if (request.signal.aborted) return;
      if (typeof file.content !== 'string') throw new Error('The source returned no readable document.');
      setResult({ path: selected.path, project: state.projectRef, content: file.content });
    }).catch((cause) => { if (!request.signal.aborted) setResult({ path: selected.path, project: state.projectRef, status: (cause as { status?: number }).status, error: timeout.aborted ? 'The document request timed out.' : cause instanceof Error ? cause.message : 'Document unavailable' }); });
    return () => request.abort();
  }, [selected.path, state.projectRef, canReadDocs]);
  return (
    <div className={`dev-route dev-docs-route ${styles.page} ${styles.docs} ${reader.page}`} data-reduced={state.preferences.motion === 'reduced' ? '' : undefined}>
      <BuildStage
        variant="docs"
        kicker="DOCS / KNOWLEDGE"
        title="Documentation"
        lede="Read the current project's Markdown files through the read-only adapter."
        stamp={`${docs.length} indexed documents · ${indexSource.label}`}
      >
      <div className={`docs-desk ${reader.desk}`}>
        <DevPanel title="Document index">
          <label className="dev-search-label" htmlFor="dev-doc-search">Search index</label>
          <input id="dev-doc-search" className="dev-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a document…" />
          <div className={reader.groups} role="group" aria-label="Document groups">
            <button type="button" aria-pressed={group === null} onClick={() => setGroup(null)}>All <em>{docs.length}</em></button>
            {groups.map((entry) => <button type="button" key={entry.label} aria-pressed={group === entry.label} onClick={() => setGroup(entry.label)}>{entry.label} <em>{entry.count}</em></button>)}
          </div>
          <div className={`dev-list dev-list--select ${reader.index}`}>
            {matching.map((doc) => (
              <button type="button" key={doc.path} className={selected.path === doc.path ? 'dev-list--selected' : ''} aria-pressed={selected.path === doc.path} onClick={() => selectDocument(doc.path)}>
                <span><strong>{doc.label}</strong><small>{doc.group}</small></span><span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
          {matching.length === 0 && <p className="dev-note" role="status">No documents match this search.</p>}
        </DevPanel>
        <DevPanel title={selected.label}>
          <div className={reader.toolbar}>
            <div className="dev-doc-meta">
              <code>{selected.path}</code><span>Read only</span>
              <span>{indexSource.label}</span>
              {sourceRevision && <span>HEAD {sourceRevision.slice(0, 12)}{state.git?.dirty ? ' · working tree changes' : ''}</span>}
            </div>
            {document?.content !== undefined && <div className={reader.modes} role="group" aria-label="Document display">
              <button type="button" aria-pressed={mode === 'reader'} onClick={() => setMode('reader')}>Reader</button>
              <button type="button" aria-pressed={mode === 'source'} onClick={() => setMode('source')}>Source</button>
            </div>}
          </div>
          {document?.error
            ? document.status === 401 || document.status === 403
              ? <div className={reader.locked}>
                  <span className={reader.lockedGlyph} aria-hidden="true">◇</span>
                  <div>
                    <strong>READ ACCESS REQUIRES AN ACCOUNT</strong>
                    <p>This reader resolves documents through the authenticated Build adapter. Until an identified account is present, the path and the index remain visible; no document body is invented.</p>
                  </div>
                  <Link href="/login?next=%2Fbuild%2Fdocs">SIGN IN TO READ ↗</Link>
                </div>
              : <DevEmpty title="DOCUMENT UNAVAILABLE" body={document.error} />
            : document?.content === undefined ? <p className="dev-note" role="status">Reading document…</p>
              : mode === 'source' ? <pre className={`dev-doc-content ${reader.raw}`} style={{ whiteSpace: state.preferences.editorWrap ? 'pre-wrap' : 'pre' }}>{document.content}</pre>
                : <DocsMarkdown key={selected.path} content={document.content} path={selected.path} documentPaths={documentPaths} onDocument={selectDocument} />}
          <p className="dev-note">{indexSource.detail}</p>
        </DevPanel>
      </div>
      </BuildStage>
    </div>
  );
}
