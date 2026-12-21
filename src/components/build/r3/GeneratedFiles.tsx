'use client';

import { useMemo, useState } from 'react';
import type { EngineeringPlan } from '@/lib/build/engineering-plan';
import type { PreviewBinding } from './usePreviewBinding';
import { makeZip, downloadZip, type ZipEntry } from './zip';
import styles from './build-studio.module.css';

type Props = {
  binding: PreviewBinding;
  plan: EngineeringPlan | null;
  model: string | null;
  agent: string | null;
  commit: string | null;
  onSelectPath: (path: string) => void;
  arabic: boolean;
};

function bytes(n: number) { return n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} kB`; }
function ext(path: string) { return path.slice(path.lastIndexOf('.') + 1).toUpperCase() || 'FILE'; }

export function GeneratedFiles({ binding, plan, model, agent, commit, onSelectPath, arabic }: Props) {
  const t = (en: string, ar: string) => (arabic ? ar : en);
  const [allOpen, setAllOpen] = useState(false);
  const [exportNote, setExportNote] = useState<string | null>(null);

  const byPath = useMemo(() => new Map((plan?.generatedProject?.files ?? []).map((f) => [f.path, f.content])), [plan]);
  const tiles = useMemo(() => {
    const written = binding.writtenFiles.map((f) => ({ path: f.path, size: f.bytes, sha: f.sha256, status: 'written' as const }));
    const writtenPaths = new Set(written.map((f) => f.path));
    const planned = binding.plannedFiles.filter((f) => !writtenPaths.has(f.path)).map((f) => ({ path: f.path, size: null as number | null, sha: null as string | null, status: 'planned' as const }));
    return [...written, ...planned];
  }, [binding.writtenFiles, binding.plannedFiles]);

  const visible = tiles.slice(0, 8);
  const extra = tiles.slice(8);

  function exportZip() {
    const real = binding.writtenFiles.filter((f) => byPath.has(f.path));
    if (!real.length) { setExportNote(t('No real written files in this session.', 'لا توجد ملفات مكتوبة حقيقية في هذه الجلسة.')); return; }
    const enc = new TextEncoder();
    const entries: ZipEntry[] = real.map((f) => ({ path: f.path, bytes: enc.encode(byPath.get(f.path) ?? '') }));
    const manifest = {
      generator: 'KNOuX Build Studio · VISUAL_R3',
      generatedAt: new Date().toISOString(),
      sessionFiles: real.length,
      model: model ?? 'UNKNOWN',
      agent: agent ?? 'UNKNOWN',
      commit: commit ?? null,
      files: real.map((f) => ({ path: f.path, bytes: f.bytes, sha256: f.sha256, status: 'written', source: 'file.written / execution.source.files' })),
      evidencePack: { included: false, reason: 'No audit result or preview screenshot was produced in this session.' },
    };
    entries.push({ path: 'manifest.json', bytes: enc.encode(JSON.stringify(manifest, null, 2)) });
    downloadZip(`knoux-session-${Date.now()}.zip`, makeZip(entries));
    setExportNote(t(`Exported ${real.length} real files + manifest.json`, `تم تصدير ${real.length} ملفات حقيقية مع manifest.json`));
  }

  return <section className={styles.files} data-region="generated-files" aria-label={t('Generated files', 'الملفات المنشأة')}>
    <div className={styles.filesHead}>
      <strong>{t('Generated Files', 'الملفات المنشأة')}</strong>
      <span>{tiles.length} {t('entries', 'مدخل')}</span>
      <button type="button" className={styles.zipButton} onClick={exportZip} disabled={!binding.writtenFiles.length} title={binding.writtenFiles.length ? t('Download the real session files', 'نزّل ملفات الجلسة الحقيقية') : t('No real written files in this session.', 'لا توجد ملفات مكتوبة حقيقية في هذه الجلسة.')}>{t('Export ZIP', 'تصدير ZIP')}</button>
    </div>
    {!tiles.length ? <p className={styles.filesEmpty}>{t('No files yet. A real plan or execution receipt will populate this grid with honest states.', 'لا ملفات بعد. ستظهر حالات صادقة عند ورود خطة أو إيصال تنفيذ حقيقي.')}</p> :
      <div className={styles.fileGrid}>
        {visible.map((file) => <button type="button" key={file.path} className={styles.fileTile} data-status={file.status} onClick={() => onSelectPath(file.path)} title={file.path}>
          <span className={styles.fileType}>{ext(file.path)}</span>
          <strong dir="ltr">{file.path}</strong>
          <span>{file.size === null ? t('planned', 'مخطط') : bytes(file.size)}</span>
          <span className={styles.sha}>{file.sha ? `sha ${file.sha.slice(0, 8)}` : t('no receipt', 'بلا إيصال')}</span>
        </button>)}
        {extra.length ? <button type="button" className={`${styles.fileTile} ${styles.moreTile}`} onClick={() => setAllOpen(true)}><strong>+{extra.length}</strong><span>{t('View all', 'عرض الكل')}</span></button> : null}
      </div>}
    {exportNote ? <p className={styles.exportNote} role="status">{exportNote}</p> : null}
    {allOpen ? <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={t('All generated files', 'كل الملفات المنشأة')}>
      <div className={styles.overlayPanel}>
        <div className={styles.filesHead}><strong>{t('All generated files', 'كل الملفات المنشأة')} · {tiles.length}</strong><button type="button" onClick={() => setAllOpen(false)} aria-label={t('Close', 'إغلاق')}>×</button></div>
        <div className={styles.overlayGrid}>{tiles.map((file, index) => <button type="button" key={file.path} className={styles.fileTile} data-status={file.status} onClick={() => { onSelectPath(file.path); setAllOpen(false); }}><span className={styles.fileIndex}>{String(index + 1).padStart(2, '0')}</span><strong dir="ltr">{file.path}</strong><span>{file.size === null ? t('planned', 'مخطط') : bytes(file.size)} · {file.status}</span><span className={styles.sha}>{file.sha ? `sha ${file.sha.slice(0, 12)}` : t('no receipt', 'بلا إيصال')}</span></button>)}</div>
      </div>
    </div> : null}
  </section>;
}
