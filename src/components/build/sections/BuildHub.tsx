'use client';

/**
 * BuildHub (A4) — the command room for KNOuX Build OS.
 *
 * Every figure on this surface is read from a real source:
 *   - the registry counts, agent names and the 18 library templates come from
 *     the server component, which reads `src/lib/market-agents/catalog.ts`;
 *   - the product count/names come from `src/data/software.ts`;
 *   - project, git, adapter, runtime and activity come from the shared
 *     workspace state (KnouxBuildWorkspace);
 *   - provider readiness is read directly from `/api/build/environment`
 *     with honest loading / error / retry states.
 *
 * The tabs are a real ARIA tablist: each tab filters the rendered sections
 * on every viewport. On narrow or short viewports the overview keeps the
 * hero and readouts while the platforms / templates tabs own their sections,
 * so no text is ever squeezed, clipped or scrolled inside a panel.
 *
 * Visual language: tone-rimmed readouts, corner ticks, display numerals and
 * quiet violet/gold glow drawn from the KNOUX Universe reference, built only
 * from approved KNOUX tokens (var(--gold), var(--brand), var(--ok), ...) and
 * logical CSS.
 */

import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { useBuildSession } from '../workspace/BuildSession';
import s from './build-hub.module.css';

export type HubTemplate = {
  slug: string;
  name: string;
  category: string;
  version: string;
  image: string;
  imageAlt: string;
};

export type HubIntegrityBucket = { parsed: number; total: number };

export type HubIntegrity = {
  templates: HubIntegrityBucket;
  agents: HubIntegrityBucket;
  workflows: HubIntegrityBucket;
};

export type BuildHubProps = {
  templates: readonly HubTemplate[];
  integrity: HubIntegrity;
  productCount: number;
  productNames: readonly string[];
  agentNames: readonly string[];
};

type HubTab = 'overview' | 'platforms' | 'templates';
type HubTone = 'gold' | 'violet' | 'ok' | 'mute';

const TABS: readonly { id: HubTab; label: string; no: string; tone: HubTone }[] = [
  { id: 'overview', label: 'نظرة عامة', no: '01', tone: 'gold' },
  { id: 'platforms', label: 'المنصات', no: '02', tone: 'violet' },
  { id: 'templates', label: 'القوالب', no: '03', tone: 'ok' },
];

const TEMPLATES_PER_PAGE = 6;
const AGENT_CHIP_LIMIT = 8;

type EnvironmentProvider = {
  id?: string;
  displayName?: string;
  configured?: boolean;
  status?: string;
};

type EnvironmentResponse = { providers?: EnvironmentProvider[] };

type ProvidersView =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; text: string; rows: { name: string; available: boolean }[] };

/** Local pagination hook: the pager drives the template grid only. */
function usePaged<T>(items: readonly T[], perPage: number) {
  const [page, setPage] = useState(0);
  const size = Math.max(1, perPage);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pages - 1);
  return {
    slice: items.slice(current * size, (current + 1) * size),
    page: current,
    pages,
    next: () => setPage(Math.min(current + 1, pages - 1)),
    prev: () => setPage(Math.max(current - 1, 0)),
  };
}

/** Provider readiness from the real environment endpoint, with abort-safe cleanup. */
function useProvidersView() {
  const session = useBuildSession();
  const canRead = session.authenticated || session.canRead;
  const [viewState, setView] = useState<ProvidersView>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!canRead) return;
    let active = true;
    void (async () => {
      try {
        const response = await fetch('/api/build/environment', {
          cache: 'no-store',
        });
        if (!response.ok) throw new Error(`environment ${response.status}`);
        const data = (await response.json()) as EnvironmentResponse;
        if (!Array.isArray(data?.providers)) throw new Error('environment providers missing');
        const providers = data.providers;
        const configured = providers.filter((provider) => provider.configured === true);
        const available = configured.filter((provider) => provider.status === 'available');
        const nameOf = (provider: EnvironmentProvider) => {
          const display = typeof provider.displayName === 'string' ? provider.displayName.trim() : '';
          if (display) return display;
          const id = typeof provider.id === 'string' ? provider.id.trim() : '';
          return id || 'مزوّد';
        };
        const availableNames = available.map(nameOf);
        const nowLabel = available.length > 0
          ? `${available.length} يعمل الآن (${availableNames.join('، ')})`
          : '0 يعمل الآن';
        if (!active) return;
        setView({
          status: 'ready',
          text: `${providers.length} مزوّدًا · ${configured.length} مهيّؤون · ${nowLabel}`,
          rows: configured.map((provider) => ({ name: nameOf(provider), available: provider.status === 'available' })),
        });
      } catch {
        if (!active) return;
        setView({ status: 'error' });
      }
    })();
    // The effect is flagged inactive on cleanup instead of aborting the
    // request: React StrictMode's development remount would otherwise turn the
    // first (discarded) read into a logged net::ERR_ABORTED. A late answer for
    // an unmounted panel is ignored, never applied.
    return () => {
      active = false;
    };
  }, [attempt, canRead]);

  const retry = useCallback(() => {
    setView({ status: 'loading' });
    setAttempt((value) => value + 1);
  }, []);

  /* The server-proven session said the guard refuses anonymous reads: show the
     same honest error state the failed read produced, without the request. */
  const view: ProvidersView = canRead ? viewState : { status: 'error' };
  return { view, retry };
}

function Icon({ name }: { name: 'software' | 'agents' | 'providers' | 'integrity' }) {
  const paths: Record<typeof name, ReactNode> = {
    software: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M4 10h16" />
        <path d="M10 10v10" />
      </>
    ),
    agents: (
      <>
        <rect x="4" y="8" width="16" height="11" rx="3" />
        <path d="M12 8V4" />
        <circle cx="9" cy="13" r="1" />
        <circle cx="15" cy="13" r="1" />
      </>
    ),
    providers: (
      <>
        <path d="M9 3v5" />
        <path d="M15 3v5" />
        <path d="M6 8h12v3a6 6 0 0 1-12 0V8z" />
        <path d="M12 17v4" />
      </>
    ),
    integrity: (
      <>
        <path d="M12 3l7 3v5c0 4.4-2.9 8.2-7 10-4.1-1.8-7-5.6-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

type HeroChip = { label: string; ok: boolean };

function HubHero({ chips }: { chips: readonly HeroChip[] }) {
  return (
    <section className={`${s.hero} ${s.card}`} data-tone="gold" aria-labelledby="hub-hero-title">
      {/* Existing KNOuX nebula art from public/creative; decorative backdrop. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={s.heroArt}
        src="/creative/build-v3-nebula.webp"
        alt=""
        width={1672}
        height={941}
        decoding="async"
      />
      <span className={s.heroVeil} aria-hidden="true" />
      <div className={s.heroBody}>
        <p className={s.heroKicker}>
          <span className={s.kickerEn}>KNOUX BUILD OS</span>
          <span className={s.kickerDot} aria-hidden="true">◆</span>
          <span>غرفة القيادة</span>
        </p>
        <h2 id="hub-hero-title" className={s.heroTitle}>
          غرفة قيادة <span className={s.heroTitleAccent}>KNOuX</span>
        </h2>
        <p className={s.heroDesc}>
          حالة المشروع والتشغيل والمزوّدين وسلامة السجل وقوالب المكتبة — كل رقم مقروء من مصدره.
        </p>
        <div className={s.heroChips} role="group" aria-label="حالة الجلسة">
          {chips.map((chip) => (
            <span key={chip.label} className={`${s.chipStat} ${chip.ok ? s.chipStatOk : ''}`} dir="auto">
              <i className={s.statDot} aria-hidden="true" />
              {chip.label}
            </span>
          ))}
        </div>
      </div>
      <div className={s.heroActions}>
        <Link href="/build/pipeline" className={s.ctaPrimary}>
          ابدأ بناءً <span aria-hidden="true">←</span>
        </Link>
        <Link href="/build/market" className={s.ctaGhost}>
          تصفّح السوق <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}

function HubStats({
  productCount,
  productNames,
  projectName,
  projectValue,
  projectPending,
  runtimeLabel,
  runtimeUrl,
  runtimeRunning,
  activityMessage,
  activityTime,
}: {
  productCount: number;
  productNames: readonly string[];
  projectName: string | null;
  projectValue: string;
  projectPending: boolean;
  runtimeLabel: string;
  runtimeUrl: string | null;
  runtimeRunning: boolean;
  activityMessage: string | null;
  activityTime: string | null;
}) {
  return (
    <div className={s.stats} role="group" aria-label="مؤشرات سريعة">
      <article className={`${s.tile} ${s.card}`} data-tone="gold">
        <h3 className={s.tileTitle}>منتجات KNOuX المسجّلة</h3>
        <p className={s.tileValue} title={productNames.join(' · ')}>{productCount}</p>
        <div className={s.tileFoot}>
          <span>من سجل المنتجات الداخلي</span>
        </div>
      </article>

      <article className={`${s.tile} ${s.card}`} data-tone="violet">
        <h3 className={s.tileTitle}>المشروع الحالي</h3>
        <p
          className={`${s.tileValue} ${s.tileValueText} ${projectName ? s.tileValueName : ''}`}
          dir="auto"
          title={projectName ?? projectValue}
        >
          {projectValue}
        </p>
        <div className={s.tileFoot}>
          <Link href="/build" className={s.tileLink}>
            {projectName ? 'افتح المشروع' : 'افتح مساحة العمل'} <span aria-hidden="true">↗</span>
          </Link>
          {projectPending ? <span className={s.tileNote}>قيد القراءة</span> : null}
        </div>
      </article>

      <article className={`${s.tile} ${s.card}`} data-tone={runtimeRunning ? 'ok' : 'violet'}>
        <h3 className={s.tileTitle}>التشغيل</h3>
        <p className={`${s.tileValue} ${s.tileValueText}`} title={runtimeUrl ?? runtimeLabel}>{runtimeLabel}</p>
        <div className={s.tileFoot}>
          <Link href="/build/settings" className={s.tileLink}>
            افتح الإعدادات لربط runtime <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </article>

      <article className={`${s.tile} ${s.card}`} data-tone={activityMessage ? 'gold' : 'mute'}>
        <h3 className={s.tileTitle}>آخر نشاط</h3>
        <p
          className={`${s.tileValue} ${s.tileValueText} ${activityMessage ? '' : s.tileValueMuted}`}
          dir="auto"
          title={activityMessage ?? undefined}
        >
          {activityMessage ?? 'لا نشاط مسجّل في هذه الجلسة'}
        </p>
        <div className={s.tileFoot}>
          <span>{activityTime ?? 'الجلسة الحالية'}</span>
        </div>
      </article>
    </div>
  );
}

function PlatformsIntro() {
  return (
    <header className={s.sectionIntro}>
      <p className={s.sectionKicker}>
        <span className={s.kickerEn}>KNOUX · PLATFORMS</span>
        <span className={s.kickerDot} aria-hidden="true">◆</span>
        <span>المنصات والسجلات</span>
      </p>
      <h2 className={s.sectionTitle}>منصات وسجلات KNOuX</h2>
      <p className={s.sectionLede}>
        أربع بوابات حقيقية: سجل البرمجيات، دليل الوكلاء، كتالوج المزوّدين، وسلامة سجل السوق — كل الأرقام من مصادرها.
      </p>
    </header>
  );
}

function HubPlatforms({
  expanded,
  productCount,
  productNames,
  agentCount,
  agentNames,
  providers,
  retryProviders,
  integrity,
  integrityText,
  integrityTooltip,
}: {
  expanded: boolean;
  productCount: number;
  productNames: readonly string[];
  agentCount: number;
  agentNames: readonly string[];
  providers: ProvidersView;
  retryProviders: () => void;
  integrity: HubIntegrity;
  integrityText: string;
  integrityTooltip: string;
}) {
  const shownAgents = agentNames.slice(0, AGENT_CHIP_LIMIT);
  const restAgents = agentNames.slice(AGENT_CHIP_LIMIT);
  const buckets: { key: string; label: string; parsed: number; total: number }[] = [
    { key: 'templates', label: 'القوالب', ...integrity.templates },
    { key: 'agents', label: 'الوكلاء', ...integrity.agents },
    { key: 'workflows', label: 'workflows', ...integrity.workflows },
  ];

  return (
    <div className={s.platforms} role="group" aria-label="المنصات والسجلات">
      <article className={`${s.pcard} ${s.card}`} data-tone="gold">
        <header className={s.pcardHead}>
          <span className={s.pcardIcon} aria-hidden="true"><Icon name="software" /></span>
          <h3 className={s.pcardTitle}>سجل البرمجيات</h3>
        </header>
        <p className={s.pcardDesc}>كتالوج منتجات KNOuX الداخلي.</p>
        <p className={s.pcardStatus}>{productCount} منتجات مسجّلة</p>
        {expanded && productNames.length > 0 ? (
          <ul className={s.pcardMore} aria-label="أسماء المنتجات المسجّلة">
            {productNames.map((name) => (
              <li key={name} className={s.pill}>{name}</li>
            ))}
          </ul>
        ) : null}
        <footer className={s.pcardFoot}>
          <Link href="/build/apps" className={s.pcardLink}>
            افتح التطبيقات <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </article>

      <article className={`${s.pcard} ${s.card}`} data-tone="violet">
        <header className={s.pcardHead}>
          <span className={s.pcardIcon} aria-hidden="true"><Icon name="agents" /></span>
          <h3 className={s.pcardTitle}>دليل الوكلاء</h3>
        </header>
        <p className={s.pcardDesc}>سجلات الوكلاء وقدراتهم من ملف السجل.</p>
        <p className={s.pcardStatus}>{agentCount} وكيلًا في السجل</p>
        {expanded && shownAgents.length > 0 ? (
          <ul className={s.pcardMore} aria-label="أمثلة من الوكلاء المسجّلين">
            {shownAgents.map((name) => (
              <li key={name} className={s.pill}>{name}</li>
            ))}
            {restAgents.length > 0 ? (
              <li className={`${s.pill} ${s.pillMore}`} title={restAgents.join(' · ')}>
                {restAgents.length} وكيلًا آخر
              </li>
            ) : null}
          </ul>
        ) : null}
        <footer className={s.pcardFoot}>
          <Link href="/build/agents" className={s.pcardLink}>
            افتح الوكلاء <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </article>

      <article className={`${s.pcard} ${s.card}`} data-tone="violet">
        <header className={s.pcardHead}>
          <span className={s.pcardIcon} aria-hidden="true"><Icon name="providers" /></span>
          <h3 className={s.pcardTitle}>كتالوج المزوّدين</h3>
        </header>
        <p className={s.pcardDesc}>من بيئة التشغيل الحقيقية.</p>
        <p
          className={`${s.pcardStatus} ${providers.status === 'error' ? s.pcardStatusError : ''} ${providers.status === 'loading' ? s.pcardStatusMuted : ''}`}
          role="status"
        >
          {providers.status === 'loading'
            ? 'جارٍ قراءة حالة المزوّدين…'
            : providers.status === 'error'
              ? 'تعذّر قراءة حالة المزوّدين الآن.'
              : providers.text}
        </p>
        {expanded ? (
          providers.status === 'ready' ? (
            providers.rows.length > 0 ? (
              <ul className={s.pcardMore} aria-label="المزوّدون المهيّؤون">
                {providers.rows.map((row) => (
                  <li key={row.name} className={`${s.pill} ${row.available ? s.pillOn : ''}`}>
                    <i className={s.pillDot} aria-hidden="true" />
                    {row.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={s.pcardMoreNote}>لا مزوّد مهيّأ في هذه البيئة.</p>
            )
          ) : providers.status === 'loading' ? (
            <ul className={`${s.pcardMore} ${s.pcardMoreSkeleton}`} aria-hidden="true">
              <li className={s.pillSkeleton} />
              <li className={s.pillSkeleton} />
              <li className={s.pillSkeleton} />
            </ul>
          ) : (
            <p className={s.pcardMoreNote}>أعد المحاولة لقراءة قائمة المزوّدين من جديد.</p>
          )
        ) : null}
        <footer className={s.pcardFoot}>
          {providers.status === 'error' ? (
            <button type="button" className={s.pcardBtn} onClick={retryProviders}>إعادة المحاولة</button>
          ) : null}
          <Link href="/build/providers" className={s.pcardLink}>
            افتح المزوّدين <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </article>

      <article className={`${s.pcard} ${s.card}`} data-tone="ok" title={integrityTooltip}>
        <header className={s.pcardHead}>
          <span className={s.pcardIcon} aria-hidden="true"><Icon name="integrity" /></span>
          <h3 className={s.pcardTitle}>سلامة سجل السوق</h3>
        </header>
        <p className={s.pcardDesc}>القوالب والوكلاء والـ workflows من ملفات السجل.</p>
        <p className={s.pcardStatus} title={integrityTooltip}>{integrityText}</p>
        {expanded ? (
          <ul className={s.meters} aria-label="تفصيل سلامة السجل">
            {buckets.map((bucket) => {
              const pct = bucket.total > 0 ? Math.max(0, Math.min(100, Math.round((bucket.parsed / bucket.total) * 100))) : 0;
              return (
                <li key={bucket.key} className={s.meter}>
                  <span className={s.meterHead}>
                    <span className={s.meterLabel}>{bucket.label}</span>
                    <span className={s.meterNum} dir="ltr">{bucket.parsed}/{bucket.total}</span>
                  </span>
                  <span className={s.meterTrack} aria-hidden="true">
                    <i className={s.meterFill} style={{ '--fill': `${pct}%` } as CSSProperties} />
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
        <footer className={s.pcardFoot}>
          <Link href="/build/market" className={s.pcardLink}>
            افتح السوق <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      </article>
    </div>
  );
}

function HubTemplates({
  templates,
  page,
  pages,
  next,
  prev,
  total,
}: {
  templates: readonly HubTemplate[];
  page: number;
  pages: number;
  next: () => void;
  prev: () => void;
  total: number;
}) {
  return (
    <section className={s.templates} aria-labelledby="hub-templates-title">
      <header className={s.tplHead}>
        <div className={s.tplHeadText}>
          <p className={s.tplKicker}>
            <span className={s.kickerEn}>LIBRARY</span>
            <span className={s.kickerDot} aria-hidden="true">◆</span>
            <span>مكتبة القوالب</span>
          </p>
          <h2 id="hub-templates-title" className={s.tplTitle}>
            قوالب المكتبة <span className={s.tplCount}>({templates.length} من {total})</span>
          </h2>
        </div>
        <nav className={s.pager} aria-label="صفحات القوالب">
          <button
            type="button"
            className={s.pagerBtn}
            onClick={prev}
            disabled={page === 0}
            aria-label="السابق"
          >
            السابق
          </button>
          <span className={s.pagerCount} aria-live="polite">صفحة {page + 1} من {pages}</span>
          <button
            type="button"
            className={s.pagerBtn}
            onClick={next}
            disabled={page >= pages - 1}
            aria-label="التالي"
          >
            التالي
          </button>
        </nav>
      </header>
      {templates.length === 0 ? (
        <p className={s.emptyNote}>لا قوالب في السجل بعد.</p>
      ) : (
        <div className={s.tplGrid}>
          {templates.map((template) => (
            <article
              key={template.slug}
              className={`${s.tcard} ${s.card}`}
              data-tone="gold"
              data-kx-card="card"
              data-group="templates"
            >
              <div className={s.tcardArt}>
                {/* Real template cover from the market asset manifest. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={template.image}
                  alt={template.imageAlt}
                  width={900}
                  height={900}
                  decoding="async"
                />
                <span className={s.tcardVer} dir="ltr">v{template.version}</span>
              </div>
              <div className={s.tcardBody} dir="ltr">
                <h3 className={s.tcardTitle}>
                  <Link
                    href={`/build/market/templates/${template.slug}`}
                    data-kx-hit
                    className={s.tcardHit}
                  >
                    {template.name}
                  </Link>
                </h3>
                <p className={s.tcardCat}>{template.category}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

const RUNTIME_LABELS: Record<string, string> = {
  running: 'يعمل — هذا النشر',
  unavailable: 'غير متاح',
  starting: 'قيد التشغيل',
  stopping: 'قيد الإيقاف',
  stopping_unavailable: 'غير متاح',
};

function formatTime(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit' }).format(date);
  } catch {
    return null;
  }
}

export function BuildHub({ templates, integrity, productCount, productNames, agentNames }: BuildHubProps) {
  const { state } = useBuildWorkspace();
  const [tab, setTab] = useState<HubTab>('overview');
  const { slice, page, pages, next, prev } = usePaged(templates, TEMPLATES_PER_PAGE);
  const { view: providers, retry: retryProviders } = useProvidersView();
  const tabRefs = useRef<Record<HubTab, HTMLButtonElement | null>>({
    overview: null,
    platforms: null,
    templates: null,
  });

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const order = TABS.map((item) => item.id);
    const index = order.indexOf(tab);
    let targetIndex: number | null = null;
    if (event.key === 'ArrowLeft') targetIndex = (index + 1) % order.length;
    else if (event.key === 'ArrowRight') targetIndex = (index - 1 + order.length) % order.length;
    else if (event.key === 'Home') targetIndex = 0;
    else if (event.key === 'End') targetIndex = order.length - 1;
    if (targetIndex === null) return;
    event.preventDefault();
    const nextTab = order[targetIndex];
    setTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  const pending = state.status === 'loading' || state.status === 'idle';
  const project = state.project;
  const projectName = project?.name ?? null;
  const projectValue = projectName
    ?? (state.status === 'error' ? 'تعذّر قراءة المشروع' : pending ? 'جارٍ قراءة المشروع…' : 'لا مشروع مفتوح');

  const runtime = state.runtime;
  const runtimeReady = Boolean(runtime.url);
  const runtimeRunning = runtimeReady && runtime.status === 'running';
  const runtimeLabel = runtimeReady
    ? RUNTIME_LABELS[runtime.status] ?? runtime.status
    : pending
      ? 'جارٍ قراءة التشغيل…'
      : 'لا تشغيل مُبلَّغ';

  const adapterLabel = state.adapter.id === 'pending'
    ? (pending ? 'جارٍ قراءة المحوّل…' : 'المحوّل غير مقروء')
    : state.adapter.label;

  const git = state.git;
  const gitLabel = git?.headSha
    ? `${git.branch ?? '—'} @ ${git.headSha.slice(0, 7)}`
    : git?.available === false || !pending
      ? 'Git غير مقروء'
      : 'جارٍ قراءة Git…';

  const chips: HeroChip[] = [
    { label: `المشروع: ${projectName ?? projectValue}`, ok: Boolean(projectName) },
    { label: `التشغيل: ${runtimeLabel}`, ok: runtimeRunning },
    { label: `المحوّل: ${adapterLabel}`, ok: state.adapter.id !== 'pending' },
    { label: `Git: ${gitLabel}`, ok: Boolean(git?.headSha) },
  ];

  const latest = state.activity[0];
  const activityMessage = latest ? latest.message : null;
  const activityTime = latest ? formatTime(latest.at) : null;

  const totalParsed = integrity.templates.parsed + integrity.agents.parsed + integrity.workflows.parsed;
  const totalRecords = integrity.templates.total + integrity.agents.total + integrity.workflows.total;
  const missing = Math.max(0, totalRecords - totalParsed);
  const integrityText = totalRecords === 0
    ? 'لا سجلات مقروءة في السجل'
    : `${totalRecords} سجلًا (${integrity.templates.total} قالبًا + ${integrity.agents.total} وكيلًا + ${integrity.workflows.total} workflows) — ${missing} مفقود`;
  const integrityTooltip = `من ملفات السجل: القوالب ${integrity.templates.parsed}/${integrity.templates.total} · الوكلاء ${integrity.agents.parsed}/${integrity.agents.total} · workflows ${integrity.workflows.parsed}/${integrity.workflows.total}`;

  const showHero = tab === 'overview';
  const showStats = tab === 'overview';
  const showPlatforms = tab === 'overview' || tab === 'platforms';
  const showTemplates = tab === 'overview' || tab === 'templates';

  return (
    <section className={s.hub} data-region="hub" data-kx-hub data-tab={tab}>
      <div
        className={s.tabbar}
        role="tablist"
        aria-label="أقسام غرفة القيادة"
        aria-orientation="horizontal"
        onKeyDown={onTabKeyDown}
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            ref={(node) => {
              tabRefs.current[item.id] = node;
            }}
            id={`hub-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls="hub-panel"
            tabIndex={tab === item.id ? 0 : -1}
            data-tone={item.tone}
            className={`${s.tab} ${tab === item.id ? s.tabActive : ''}`}
            onClick={() => setTab(item.id)}
          >
            <span className={s.tabNo} aria-hidden="true">{item.no}</span>
            <span className={s.tabLabel}>{item.label}</span>
          </button>
        ))}
      </div>

      <div id="hub-panel" role="tabpanel" aria-labelledby={`hub-tab-${tab}`} className={s.panel}>
        {showHero ? <HubHero chips={chips} /> : null}

        {showStats ? (
          <HubStats
            productCount={productCount}
            productNames={productNames}
            projectName={projectName}
            projectValue={projectValue}
            projectPending={pending}
            runtimeLabel={runtimeLabel}
            runtimeUrl={runtime.url}
            runtimeRunning={runtimeRunning}
            activityMessage={activityMessage}
            activityTime={activityTime}
          />
        ) : null}

        {tab === 'platforms' ? <PlatformsIntro /> : null}

        {showPlatforms ? (
          <HubPlatforms
            expanded={tab === 'platforms'}
            productCount={productCount}
            productNames={productNames}
            agentCount={integrity.agents.parsed}
            agentNames={agentNames}
            providers={providers}
            retryProviders={retryProviders}
            integrity={integrity}
            integrityText={integrityText}
            integrityTooltip={integrityTooltip}
          />
        ) : null}

        {showTemplates ? (
          <HubTemplates
            templates={slice}
            page={page}
            pages={pages}
            next={next}
            prev={prev}
            total={templates.length}
          />
        ) : null}
      </div>
    </section>
  );
}
