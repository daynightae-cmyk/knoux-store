/**
 * The one and only adapter between the real generation pipeline and the
 * mascot state machine.
 *
 * Provenance of every raw event (what this checkout actually publishes):
 *   run.started     engineering.requestId + stage entering RESOLVING/ROUTING/GENERATING
 *   plan.stream     engineering.streamText / engineering.characters (consumePlanStream)
 *   file.written    engineering.execution.source.files (GeneratedFileReceipt.path)
 *   plan.ready      engineering.stage === PLANNED | REVIEWING | COMPLETE
 *   preview.ready   state.preview.readiness === 'ready' && readyUrl === previewTarget
 *   run.failed      engineering.error | execution.error | state.error
 *   run.cancelled   engineering.stage === CANCELLED
 *
 * NOT published by this checkout, and therefore never emitted:
 *   - line-by-line source code deltas (file.written carries path/bytes/sha256 only);
 *   - provider reasoning summaries (gen.thinking carries no summary);
 *   - gate exit codes (no gate runner event exists on the client stream).
 */

import type { MascotEvent, MascotFailure, MascotFailureKind } from './mascot-state';

export type RawMascotEvent =
  | { kind: 'run.started'; runId: string }
  | { kind: 'plan.stream'; runId: string; path: string; text: string }
  | { kind: 'file.written'; runId: string; path: string }
  | { kind: 'plan.ready'; runId: string; reason: string }
  | { kind: 'preview.ready'; runId: string }
  | { kind: 'run.failed'; runId: string; failure: MascotFailure }
  | { kind: 'run.cancelled'; runId: string };

export type MascotSource = {
  subscribe(fn: (ev: RawMascotEvent) => void): () => void;
  publish(ev: RawMascotEvent): void;
};

export function createMascotSource(): MascotSource {
  const listeners = new Set<(ev: RawMascotEvent) => void>();
  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    publish(ev) {
      for (const fn of listeners) fn(ev);
    },
  };
}

export type FailureInput = {
  message: string;
  status?: number;
  code?: string;
  source?: string;
  attempt?: number;
};

const TS_CODE = /\bTS\d{3,5}\b/;
const LOCATION = /((?:[\w.-]+\/)+[\w.-]+\.\w+):(\d+)/;

/** Classifies a real failure from its own fields. Never invents a cause. */
export function toFailure(input: FailureInput): MascotFailure {
  const message = String(input.message ?? '').trim() || 'unknown error';
  const status = input.status;
  const code = input.code ?? message.match(TS_CODE)?.[0];
  const where = message.match(LOCATION);

  let kind: MascotFailureKind = 'unknown';
  if (code && /^TS\d+$/.test(code)) kind = 'typecheck';
  else if (status === 401 || status === 403) kind = 'provider-auth';
  else if (status === 429) kind = 'provider-rate';
  else if (/failed to fetch|networkerror|econnrefused|enotfound|network request/i.test(message)) kind = 'network';
  else if (/eslint|lint rule|no-unused-vars|no-explicit-any/i.test(message)) kind = 'lint';
  else if (/iframe|preview document|preview/i.test(message)) kind = 'preview';
  else if (/build failed|failed to compile|webpack|turbopack/i.test(message)) kind = 'build';
  else if (/test failed|assertionerror|not ok \d/i.test(message)) kind = 'test';
  else if (/refus|declined|not permitted|policy/i.test(message)) kind = 'refusal';

  const file = where?.[1];
  const line = where?.[2] ? Number(where[2]) : undefined;

  return {
    kind,
    code,
    file,
    line: Number.isFinite(line) ? line : undefined,
    message,
    attempt: Math.max(1, Math.floor(input.attempt ?? 1)),
  };
}

const lineLengthsOf = (text: string) => text.split('\n').map((line) => line.length);

/** Maps raw pipeline events onto the mascot's event contract. */
export function bridge(src: MascotSource, emit: (e: MascotEvent) => void) {
  return src.subscribe((ev) => {
    switch (ev.kind) {
      case 'run.started':
        emit({ type: 'gen.started', runId: ev.runId });
        break;
      case 'plan.stream': {
        const lengths = lineLengthsOf(ev.text);
        emit({
          type: 'gen.chunk',
          runId: ev.runId,
          path: ev.path,
          line: lengths.length,
          lineLengths: lengths.slice(-6),
        });
        break;
      }
      case 'file.written':
        emit({ type: 'gen.file.begin', runId: ev.runId, path: ev.path });
        emit({ type: 'gen.file.end', runId: ev.runId, path: ev.path });
        break;
      case 'plan.ready':
        emit({ type: 'gen.needs-input', runId: ev.runId, reason: ev.reason });
        break;
      case 'preview.ready':
        emit({ type: 'preview.ready', runId: ev.runId });
        break;
      case 'run.failed':
        emit({ type: 'gen.failed', runId: ev.runId, failure: ev.failure });
        break;
      case 'run.cancelled':
        emit({ type: 'gen.cancelled', runId: ev.runId });
        break;
      default:
        // Unknown event: ignored on purpose, never guessed.
        break;
    }
  });
}
