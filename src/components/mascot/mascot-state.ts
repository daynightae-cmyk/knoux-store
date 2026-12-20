/**
 * KNOuX Living Sentinel — state machine.
 *
 * The single source of truth for the mascot. It is the same lifecycle the
 * Living Sigil already derives (Dormant · Awakening · Initializing · Processing
 * · Waiting · Success · Error · Cancelled) with two additions the mascot needs:
 * `writing` (a real file/stream event is arriving) and `flying` (a real route
 * transition is in progress).
 *
 * Rules that are not negotiable:
 *   - no timer ever changes a state; anger only cools on a real success,
 *     cancellation or a brand-new run;
 *   - every caption is assembled from fields of the event that caused it;
 *   - events from a previous run are ignored;
 *   - an event that carries an empty `runId` is rejected outright.
 */

export type MascotFailureKind =
  | 'typecheck'
  | 'lint'
  | 'build'
  | 'test'
  | 'provider-auth'
  | 'provider-rate'
  | 'network'
  | 'preview'
  | 'refusal'
  | 'unknown';

export type MascotFailure = {
  kind: MascotFailureKind;
  code?: string;
  file?: string;
  line?: number;
  /** The real error text exactly as it arrived. */
  message: string;
  /** The real attempt counter. */
  attempt: number;
};

export type MascotEvent =
  | { type: 'gen.started'; runId: string }
  | { type: 'gen.thinking'; runId: string; summary?: string }
  | { type: 'gen.file.begin'; runId: string; path: string }
  | { type: 'gen.chunk'; runId: string; path: string; line: number; lineLengths: number[] }
  | { type: 'gen.file.end'; runId: string; path: string }
  | { type: 'gen.needs-input'; runId: string; reason: string }
  | { type: 'gate.result'; runId: string; gate: string; exit: number }
  | { type: 'gen.failed'; runId: string; failure: MascotFailure }
  | { type: 'gen.completed'; runId: string }
  | { type: 'preview.ready'; runId: string }
  | { type: 'gen.cancelled'; runId: string }
  | { type: 'nav.start'; to: string }
  | { type: 'nav.end'; to: string };

export type Pose =
  | 'dormant'
  | 'idle'
  | 'writing'
  | 'waiting'
  | 'success'
  | 'error'
  | 'cancelled'
  | 'flying';

export type Caption = { tag: string; text: string };

export type Model = {
  pose: Pose;
  runId?: string;
  anger: 0 | 1 | 2 | 3;
  caption?: Caption;
  lastFailure?: MascotFailure;
  lineLengths: number[];
  resume?: Pose;
};

export const initial: Model = { pose: 'dormant', anger: 0, lineLengths: [] };

const HEAD: Record<MascotFailureKind, string> = {
  typecheck: 'خطأ أنواع',
  lint: 'قاعدة lint',
  build: 'فشل البناء',
  test: 'اختبار فاشل',
  'provider-auth': 'المزوّد رفض المفتاح',
  'provider-rate': 'المزوّد قيّد الطلبات',
  network: 'انقطع الاتصال',
  preview: 'المعاينة لم تجهز',
  refusal: 'المزوّد رفض الطلب',
  unknown: 'فشل غير مصنّف',
};

const cut = (s: string, n = 80) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

/** The only place an anger reason is written: straight from the real failure. */
export function reasonFor(f: MascotFailure): string {
  const where = f.file ? ` — ${f.file}${f.line ? ':' + f.line : ''}` : '';
  return `${HEAD[f.kind] ?? HEAD.unknown}${f.code ? ' ' + f.code : ''}${where}: ${cut(f.message)}`;
}

export function reduce(m: Model, e: MascotEvent): Model {
  // An event that carries a runId must carry a real one.
  if ('runId' in e && (typeof e.runId !== 'string' || e.runId.length === 0)) return m;
  // Events from a previous run are ignored.
  if ('runId' in e && m.runId && e.runId !== m.runId && e.type !== 'gen.started') return m;

  switch (e.type) {
    case 'gen.started':
      return { ...initial, pose: 'idle', runId: e.runId, caption: { tag: 'بدأت', text: 'بدأ التوليد' } };
    case 'gen.thinking':
      return { ...m, pose: 'writing', caption: { tag: 'أفكر', text: e.summary ?? '…' } };
    case 'gen.file.begin':
      return { ...m, pose: 'writing', caption: { tag: 'أكتب', text: e.path } };
    case 'gen.chunk':
      return {
        ...m,
        pose: 'writing',
        lineLengths: e.lineLengths.slice(-6),
        caption: { tag: 'أكتب', text: `${e.path} · سطر ${e.line}` },
      };
    case 'gen.needs-input':
      return { ...m, pose: 'waiting', caption: { tag: 'أحتاج منك', text: e.reason } };
    case 'gate.result':
      return e.exit === 0
        ? { ...m, caption: { tag: 'نجح', text: `${e.gate} · exit 0` } }
        : m; // the failure arrives as gen.failed with its own details
    case 'gen.failed': {
      const anger = Math.min(3, Math.max(1, e.failure.attempt)) as 1 | 2 | 3;
      return {
        ...m,
        pose: 'error',
        anger,
        lastFailure: e.failure,
        caption: { tag: 'غاضب لأن', text: reasonFor(e.failure) },
      };
    }
    case 'gen.completed':
    case 'preview.ready': {
      const fixed = m.lastFailure ? ` · أصلحتُ: ${reasonFor(m.lastFailure)}` : '';
      return {
        ...m,
        pose: 'success',
        anger: 0,
        lastFailure: undefined,
        caption: {
          tag: 'تمّ',
          text: (e.type === 'preview.ready' ? 'المعاينة جاهزة' : 'اكتمل التوليد') + fixed,
        },
      };
    }
    case 'gen.cancelled':
      return { ...m, pose: 'cancelled', anger: 0, caption: { tag: 'أُلغي', text: 'أُلغي التوليد' } };
    case 'nav.start':
      return { ...m, resume: m.pose, pose: 'flying' };
    case 'nav.end':
      return { ...m, pose: m.resume ?? 'idle', resume: undefined };
    default:
      return m;
  }
}
