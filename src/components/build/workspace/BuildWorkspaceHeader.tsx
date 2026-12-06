'use client';

import type { ReactNode } from 'react';
import type { BuildWorkspaceState } from '@/lib/build/workspace-state';
import { MARK_PATHS, MARK_VIEW_BOX } from '@/lib/knouxMark';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { useBuildWorkspace } from './KnouxBuildWorkspace';

/** The canonical mark, so the workspace header carries the same identity. */
function HeadGlyph() {
  return (
    <svg className="bo-head__glyph" viewBox={`0 0 ${MARK_VIEW_BOX.width} ${MARK_VIEW_BOX.height}`} aria-hidden="true" focusable="false">
      {MARK_PATHS.map((path) => (
        <path key={path.id} d={path.d} fill="none" stroke="var(--bo-violet)" strokeWidth="10" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

type Tone = 'violet' | 'green' | 'amber' | 'red' | 'dim';
type Fact = { k: string; v: string; tone?: Tone };
type Translate = (english: string, arabic: string) => string;

/*
 * Each fact is derived in its own small function. The header itself is then a
 * flat list of reads with no branching, which keeps the component's cognitive
 * complexity low without moving the honesty rules ("UNREAD", "UNDECLARED",
 * "UNAVAILABLE") out of one readable place. No value here is invented: every
 * one is a fetched fact or the explicit record of a missing one.
 */

function environmentFact(adapter: BuildWorkspaceState['adapter'], copy: Translate): Fact {
  return {
    k: copy('Environment', 'البيئة'),
    v: adapter.environment.toUpperCase(),
    tone: adapter.environment === 'production' ? 'violet' : 'green',
  };
}

function projectFact(project: BuildWorkspaceState['project'], copy: Translate): Fact {
  return { k: copy('Project', 'المشروع'), v: project?.name ?? 'UNREAD', tone: project ? undefined : 'amber' };
}

function frameworkFact(project: BuildWorkspaceState['project'], copy: Translate): Fact {
  const framework = project?.framework ?? 'UNDECLARED';
  return { k: copy('Framework', 'الإطار التقني'), v: framework, tone: project?.framework ? undefined : 'dim' };
}

function branchFact(git: BuildWorkspaceState['git'], copy: Translate): Fact {
  const value = git?.branch ?? (git?.available === false ? 'NO .git' : 'UNREAD');
  return { k: copy('Branch', 'الفرع'), v: value, tone: git?.branch ? 'green' : 'dim' };
}

function headFact(git: BuildWorkspaceState['git'], copy: Translate): Fact {
  return {
    k: copy('Head', 'آخر التزام'),
    v: git?.headSha ? git.headSha.slice(0, 10) : 'UNREAD',
    tone: git?.headSha ? undefined : 'dim',
  };
}

function workingTreeFact(git: BuildWorkspaceState['git'], copy: Translate): Fact {
  let value = 'UNKNOWN';
  let tone: Tone = 'dim';
  if (git?.available) {
    value = git.dirty ? `${git.files.length} CHANGED` : 'CLEAN';
    tone = git.dirty ? 'amber' : 'green';
  }
  return { k: copy('Working tree', 'شجرة العمل'), v: value, tone };
}

function runtimeFact(runtime: BuildWorkspaceState['runtime'], copy: Translate): Fact {
  return {
    k: copy('Runtime', 'بيئة التشغيل'),
    v: runtime.status.toUpperCase(),
    tone: runtime.status === 'running' ? 'green' : 'dim',
  };
}

function senshialFact(ai: BuildWorkspaceState['ai'], copy: Translate): Fact {
  return { k: copy('Senshial', 'سينشال'), v: ai.mode.toUpperCase(), tone: ai.mode === 'execute' ? 'amber' : 'violet' };
}

function routingFact(ai: BuildWorkspaceState['ai'], copy: Translate): Fact {
  const resolved = ai.routing?.status === 'resolved';
  const value = resolved
    ? `${ai.routing?.providerId?.toUpperCase() ?? '—'} / ${(ai.routing?.modelId ?? '—').toUpperCase()}`
    : 'UNAVAILABLE';
  return { k: copy('Routing', 'التوجيه'), v: value, tone: resolved ? 'green' : 'dim' };
}

function configFact(environment: BuildWorkspaceState['environment'], copy: Translate): Fact {
  const present = environment.signals.filter((signal) => signal.present).length;
  return {
    k: copy('Config', 'الإعدادات'),
    v: `${present}/${environment.signals.length}`,
    tone: environment.signals.some((signal) => signal.present) ? 'violet' : 'dim',
  };
}

/**
 * The one reusable workspace header.
 *
 * Every Build surface that needs a header uses this component: the product
 * identity, the measured facts and, through the slot, the controls of the
 * surface itself. The facts are never invented — every value below is derived
 * from a fetched fact or from the explicit absence of one.
 *
 * The copy follows the site language, because the Arabic workspace reference
 * is a right-to-left composition and an English instrument bar inside it would
 * be a mirrored page rather than an Arabic one.
 */
export function BuildWorkspaceHeader({ intentSummary, children }: { intentSummary: string | null; children?: ReactNode }) {
  const { state } = useBuildWorkspace();
  const { adapter, project, git, ai, runtime, environment } = state;
  const language = useSiteLanguage();
  const copy: Translate = (english, arabic) => resolveRouteCopy(language, english, arabic);

  const facts: Fact[] = [
    environmentFact(adapter, copy),
    projectFact(project, copy),
    frameworkFact(project, copy),
    branchFact(git, copy),
    headFact(git, copy),
    workingTreeFact(git, copy),
    runtimeFact(runtime, copy),
    senshialFact(ai, copy),
    routingFact(ai, copy),
    configFact(environment, copy),
  ];

  return (
    <header className="bo-head">
      <div className="bo-head__ident">
        <HeadGlyph />
        <div className="bo-head__title">
          <span className="bo-head__name">{copy('KNOuX Build OS', 'نظام KNOuX للبناء')}</span>
          <span className="bo-head__sub">
            {intentSummary ? intentSummary : copy('INTENT NOT COMPILED', 'لم تُترجم النية بعد')}
            {adapter.id !== 'pending' ? ` · ${adapter.label}` : ''}
          </span>
        </div>
      </div>
      {children ? <div className="bo-head__slot">{children}</div> : null}
      {/*
        The strip is a scroll region, so it is focusable and named. Without the
        name a keyboard user lands on a scrollable box with no way to know what
        it holds.
      */}
      <div className="bo-head__strip" role="group" tabIndex={0} aria-label={copy('Workspace facts', 'حقائق مساحة العمل')}>
        {facts.map((fact) => (
          <div className="bo-fact" key={fact.k}>
            <span className="bo-fact__k">{fact.k}</span>
            <span className="bo-fact__v" data-tone={fact.tone ?? 'default'} title={fact.v}>
              {fact.v}
            </span>
          </div>
        ))}
      </div>
    </header>
  );
}
