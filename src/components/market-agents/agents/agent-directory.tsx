'use client';

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';
import { AgentCard } from '../shared/cards';
import { MgIcon } from '../shared/icons';

export type AgentCardData = {
  readonly slug: string;
  readonly displayName: string;
  readonly role: string;
  readonly roleLabel: string;
  readonly summary: string;
  readonly capabilities: readonly string[];
  readonly art: MarketAsset | null;
};

export type AgentRoleOption = { readonly id: string; readonly label: string; readonly count: number };

/**
 * Roster pagination fits the fixed R3 viewport (C1): the browser measures the
 * roster area and its real column count, then picks 12 cards/page at most
 * (cols × rows that fit without clipping). The shell never scrolls, so the page
 * size adapts on resize instead of pushing the pager under the fold.
 */
const CARD_HEIGHT_BUDGET = 126;
const ROW_GAP = 9;
const MAX_PAGE_SIZE = 12;
const SEARCH_PLACEHOLDER = 'ابحث باسم الوكيل أو الدور أو القدرة…';

type GridSnapshot = { readonly pageSize: number };
const INITIAL_SNAPSHOT: GridSnapshot = { pageSize: MAX_PAGE_SIZE };
let snapshot: GridSnapshot = INITIAL_SNAPSHOT;
const listeners = new Set<() => void>();
let observedGrid: HTMLElement | null = null;
let gridObserver: ResizeObserver | null = null;

function emitPageSize(pageSize: number) {
  if (pageSize === snapshot.pageSize) return;
  snapshot = { pageSize };
  for (const listener of listeners) listener();
}

function measureGrid() {
  if (!observedGrid || observedGrid.clientHeight <= 0) return;
  const template = getComputedStyle(observedGrid).gridTemplateColumns;
  const tracks = template.split(' ').filter((track) => track.length > 0 && track !== 'none').length;
  const cols = Math.max(1, tracks);
  const rows = Math.max(1, Math.floor((observedGrid.clientHeight + ROW_GAP) / (CARD_HEIGHT_BUDGET + ROW_GAP)));
  emitPageSize(Math.max(1, Math.min(MAX_PAGE_SIZE, cols * rows)));
}

/** Ref callback handed to the page grid; stable so it only runs on mount/unmount. */
export function useObserveGrid() {
  return useCallback((node: HTMLDivElement | null) => {
    if (observedGrid === node) return;
    if (observedGrid) gridObserver?.unobserve(observedGrid);
    observedGrid = node;
    if (!node) return;
    if (typeof ResizeObserver === 'undefined') {
      queueMicrotask(measureGrid);
      return;
    }
    gridObserver ??= new ResizeObserver(() => measureGrid());
    /* observe() delivers an initial notification as soon as layout exists. */
    gridObserver.observe(node);
  }, []);
}

function subscribeGrid(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getGridSnapshot() {
  return snapshot;
}

function getServerGridSnapshot() {
  return INITIAL_SNAPSHOT;
}

/** Server snapshot is the desktop 12; the measured size takes over after mount. */
export function useAgentsPageSize(): number {
  return useSyncExternalStore(subscribeGrid, getGridSnapshot, getServerGridSnapshot).pageSize;
}

export function AgentDirectory({ agents, roles }: AgentDirectoryProps) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(0);
  const pageSize = useAgentsPageSize();
  const attachGrid = useObserveGrid();

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return agents.filter((agent) => {
      if (role !== 'all' && agent.role !== role) return false;
      if (!needle) return true;
      /* Records keep role keys and capabilities in snake_case; the spaced
         forms are what a visitor can type ("3d art direction"). */
      const haystack = [
        agent.displayName,
        agent.roleLabel,
        agent.role.replaceAll('_', ' '),
        agent.summary,
        ...agent.capabilities,
        ...agent.capabilities.map((capability) => capability.replaceAll('_', ' ')),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [agents, query, role]);

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = visible.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const filtered = role !== 'all' || query.trim().length > 0;

  const clearFilters = () => {
    setQuery('');
    setRole('all');
    setPage(0);
  };

  return (
    <div className={styles.directory}>
      <div className={styles.directoryToolbar} aria-label="تصفية دليل الوكلاء">
        <label className={styles.searchField}>
          <MgIcon name="search" size={16} />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder={SEARCH_PLACEHOLDER}
            aria-label="ابحث في الوكلاء"
          />
        </label>
        <label className={styles.roleSelectWrap}>
          <span className={styles.roleSelectLabel}>الدور</span>
          <select
            className={styles.roleSelect}
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(0);
            }}
            aria-label="تصفية حسب الدور"
          >
            <option value="all">كل الأدوار ({agents.length})</option>
            {roles.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label} · {entry.count}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className={styles.clearButton} onClick={clearFilters} disabled={!filtered}>
          مسح الفلاتر
        </button>
        <p
          className={styles.resultLine}
          aria-live="polite"
          title={`عدّ محلي من سجلات السجل: ${agents.length} ملف وكيل`}
        >
          عرض <b>{visible.length}</b> من {agents.length} وكيلًا
        </p>
      </div>

      {pageRows.length ? (
        <div className={styles.agentGrid} ref={attachGrid}>
          {pageRows.map((agent) => (
            <AgentCard
              key={agent.slug}
              slug={agent.slug}
              displayName={agent.displayName}
              roleLabel={agent.roleLabel}
              summary={agent.summary}
              capabilities={agent.capabilities}
              art={agent.art}
            />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <MgIcon name="bot" size={26} />
          <strong>لا يوجد وكيل يطابق هذا الفلتر</strong>
          <p>يضم الدليل {agents.length} وكيلًا مسجّلًا. امسح البحث أو اختر دورًا آخر.</p>
          <button type="button" className={`${styles.button} ${styles.buttonGhost}`} onClick={clearFilters}>
            مسح الفلاتر
          </button>
        </div>
      )}

      {pageCount > 1 ? (
        <nav className={styles.pager} aria-label="صفحات دليل الوكلاء">
          <button
            type="button"
            className={styles.pagerBtn}
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
          >
            السابق
          </button>
          <span className={styles.pagerStatus} aria-live="polite">
            صفحة {safePage + 1} من {pageCount}
          </span>
          <button
            type="button"
            className={styles.pagerBtn}
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage(safePage + 1)}
          >
            التالي
          </button>
        </nav>
      ) : null}
    </div>
  );
}

export type AgentDirectoryProps = {
  readonly agents: readonly AgentCardData[];
  readonly roles: readonly AgentRoleOption[];
};
