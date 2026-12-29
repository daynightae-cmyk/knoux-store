'use client';

import { useState } from 'react';
import styles from '../market-agents.module.css';
import { MgIcon } from '../shared/icons';

export function CopyAgentJson({ json }: Readonly<{ json: string }>) {
  const [label, setLabel] = useState('نسخ تعريف الوكيل (JSON)');
  const [failed, setFailed] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setFailed(false);
      setLabel('تم النسخ');
      window.setTimeout(() => setLabel('نسخ تعريف الوكيل (JSON)'), 1800);
    } catch {
      setFailed(true);
      setLabel('تعذّر النسخ');
    }
  };

  return (
    <button
      type="button"
      className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`}
      onClick={copy}
      data-copy-agent-json
      data-copy-state={failed ? 'failed' : 'ready'}
      title={failed ? 'تعذر النسخ إلى الحافظة' : 'نسخ التعريف JSON'}
    >
      <MgIcon name="download" size={13} /> {label}
    </button>
  );
}
