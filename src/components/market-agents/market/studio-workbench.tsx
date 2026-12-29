'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { MarketAsset } from '@/lib/market-agents/types';
import styles from '../market-agents.module.css';
import { MgIcon } from '../shared/icons';

export type StudioTemplate = {
  slug: string;
  name: string;
  category: string;
  version: string;
  license: string;
  entryPoint: string;
  technologies: string[];
  frameworks: string[];
  slots: { id: string; label: string; type: string }[];
  art: MarketAsset | null;
  monogram: string;
};

/**
 * Studio / Remix workbench.
 *
 * This is a real inspection surface over the registry: the left column is the
 * catalogue, the canvas shows the selected package's own artwork, and the
 * inspector reads that package's manifest. Editing is not simulated — the
 * authoring runtime is not connected, so every write action is disabled and
 * says why. The selection is local state, so keyboard users get the same
 * feedback as pointer users.
 */
export function StudioWorkbench({ templates, mode }: Readonly<{ templates: StudioTemplate[]; mode: 'studio' | 'remix' }>) {
  const [selectedSlug, setSelectedSlug] = useState(templates[0]?.slug ?? '');
  const selected = useMemo(() => templates.find((template) => template.slug === selectedSlug) ?? templates[0], [templates, selectedSlug]);

  if (!selected) {
    return (
      <div className={styles.empty}>
        <MgIcon name="package" size={26} />
        <strong>The registry returned no templates</strong>
        <p>Nothing can be opened in the workbench until the registry is available.</p>
      </div>
    );
  }

  return (
    <div className={styles.editor}>
      <section className={styles.editorPane}>
        <div className={styles.panelHead}>
          <MgIcon name="layout" size={15} />
          <h2>Templates</h2>
          <small>{templates.length}</small>
        </div>
        <div className={styles.editorList} role="listbox" aria-label="Registry templates">
          {templates.map((template) => (
            <button
              key={template.slug}
              type="button"
              role="option"
              aria-selected={template.slug === selected.slug}
              className={styles.editorItem}
              onClick={() => setSelectedSlug(template.slug)}
            >
              <MgIcon name="layout" size={14} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{template.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.editorPane}>
        <div className={styles.editorToolbar}>
          <MgIcon name="move" size={13} />
          <span>{mode === 'studio' ? 'Design canvas' : 'Remix canvas'}</span>
          <span style={{ marginInlineStart: 'auto' }}>read-only</span>
          <button type="button" className={`${styles.button} ${styles.smallButton}`} disabled title="The authoring runtime is not connected to this deployment.">
            <MgIcon name="download" size={12} /> Export
          </button>
        </div>
        <div className={styles.editorCanvas} role="region" aria-label={mode === 'studio' ? 'Design canvas' : 'Remix canvas'} tabIndex={0}>
          {selected.art ? (
            <Image src={selected.art.path} alt={selected.art.alt} width={selected.art.width ?? 1200} height={selected.art.height ?? 750} sizes="(max-width: 980px) 90vw, 55vw" />
          ) : (
            <div className={styles.artFallback} style={{ position: 'relative', inset: 'auto', width: '100%', minHeight: 220, borderRadius: 12 }}>
              <MgIcon name="layout" size={28} />
              <b>{selected.monogram}</b>
              <small>{selected.category}</small>
            </div>
          )}
          <p className={styles.note} style={{ maxWidth: '46ch' }}>
            {mode === 'studio'
              ? 'The canvas renders the package artwork from the registry. No design document is loaded, because the authoring runtime is not connected — nothing here pretends to be editable.'
              : 'Remix reads the real licence and slots of this package. Applying a remix requires the authoring runtime and a signed-in operator, neither of which this deployment provides.'}
          </p>
        </div>
      </section>

      <aside className={styles.editorPane} aria-label={mode === 'studio' ? 'Design properties' : 'Remix plan'}>
        <div className={styles.panelHead}>
          <MgIcon name="sliders" size={15} />
          <h2>{mode === 'studio' ? 'Properties' : 'Remix plan'}</h2>
        </div>
        <div className={styles.editorList}>
          <div className={styles.field}><span>Package</span><strong>{selected.name}</strong></div>
          <div className={styles.field}><span>Version</span><strong>v{selected.version}</strong></div>
          <div className={styles.field}><span>Licence</span><strong>{selected.license}</strong></div>
          <div className={styles.field}><span>Entry point</span><strong style={{ overflowWrap: 'anywhere' }}>{selected.entryPoint || 'Not declared'}</strong></div>
          <div className={styles.field}><span>Frameworks</span><strong>{selected.frameworks.join(', ') || 'Not declared'}</strong></div>
          <div className={styles.field}><span>Technologies</span><strong style={{ overflowWrap: 'anywhere' }}>{selected.technologies.join(' · ') || 'Not declared'}</strong></div>
          <div className={styles.field}><span>Customisation slots</span><strong>{selected.slots.length}</strong></div>
          {selected.slots.slice(0, 4).map((slot) => (
            <div key={slot.id} className={styles.field}>
              <span>{slot.type}</span>
              <strong style={{ fontWeight: 400 }}>{slot.label}</strong>
            </div>
          ))}
          <Link className={`${styles.button} ${styles.buttonGhost} ${styles.smallButton}`} href={`/build/market/templates/${selected.slug}`}>
            <MgIcon name="package" size={13} /> Open package record
          </Link>
          <button
            type="button"
            className={`${styles.button} ${styles.smallButton}`}
            disabled
            title="No authoring runtime is connected, so this action cannot run."
          >
            <MgIcon name={mode === 'remix' ? 'move' : 'settings'} size={13} /> {mode === 'remix' ? 'Apply remix' : 'Save design'}
          </button>
        </div>
      </aside>
    </div>
  );
}