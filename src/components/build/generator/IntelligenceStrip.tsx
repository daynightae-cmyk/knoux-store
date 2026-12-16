'use client';

import { useId, useRef, useState, type ReactElement } from 'react';
import type { NormalizedModel, ProviderHealth } from '@/lib/ai/types';
import type { GenerationProfile } from '@/lib/build/profile';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { ComposerModelPicker } from './ComposerModelPicker';
import { AnchoredPopover } from './AnchoredPopover';
import { MarketplaceControls } from '../workspace/MarketplaceControls';
import styles from './intelligence-strip.module.css';

interface IntelligenceStripProps {
  models: NormalizedModel[];
  providers: ProviderHealth[];
  loading: boolean;
  error: string | null;
  onModelSelect: (model: NormalizedModel) => void;
  onSetAuto: () => void;
}

type SectionKey = 'agents' | 'skills' | 'connectors';
const PANEL_SECTION: Record<string, SectionKey> = { agent: 'agents', skills: 'skills', connectors: 'connectors' };

/**
 * `MarketplaceControls` takes a `section` filter only in the marketplace branch.
 * The prop is capability-detected from the component's arity so this screen
 * builds against either signature and never assumes a filter that is not there.
 */
const SectionedMarketplace = MarketplaceControls as unknown as (props: { section?: SectionKey }) => ReactElement;
const marketplaceSupportsSection = MarketplaceControls.length > 0;

export function IntelligenceStrip({
  models,
  providers,
  loading,
  error,
  onModelSelect,
  onSetAuto,
}: IntelligenceStripProps) {
  const { state, dispatch } = useBuildWorkspace();
  const language = useSiteLanguage();
  const t = (english: string, arabic: string) => resolveRouteCopy(language, english, arabic);
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const panelId = useId();
  const panelTriggers = useRef<Record<string, HTMLButtonElement | null>>({});

  const selectedModel = state.ai.modelId && state.ai.providerId
    ? { providerId: state.ai.providerId, modelId: state.ai.modelId }
    : null;

  const selectedAgent = state.marketplace?.selectedAgent;
  const selectedSkill = state.marketplace?.selectedSkill;
  const selectedTools = state.marketplace?.selectedConnectorTools || [];

  const MARKET_CONTROLS = [
    { id: 'agent', label: ['AGENT', 'الوكيل'] as const, fallback: ['Select Agent', 'اختر وكيلاً'] as const, value: () => selectedAgent?.display_name },
    { id: 'skills', label: ['SKILLS', 'المهارات'] as const, fallback: ['Add Skills', 'أضف مهارات'] as const, value: () => selectedSkill?.name },
    {
      id: 'connectors',
      label: ['CONNECTORS', 'الموصلات'] as const,
      fallback: ['Connect', 'ربط'] as const,
      value: () => (selectedTools.length > 0 ? `${selectedTools.length} ${t('tools', 'أداة')}` : undefined),
    },
  ];

  return (
    <div className={styles['intelligence-strip']}>
      <div className={styles['intelligence-strip__controls']}>
        {/* Provider/Model Selector */}
        <div className={styles['intelligence-control']}>
          <label className={styles['intelligence-control__label']}>{t('MODEL', 'النموذج')}</label>
          <ComposerModelPicker
            models={models}
            providers={providers}
            selected={selectedModel}
            routingMode={state.ai.routingMode}
            onSelect={onModelSelect}
            onSetAuto={onSetAuto}
            loading={loading}
            error={error}
          />
        </div>

        {/* Effort Selector */}
        <div className={styles['intelligence-control']}>
          <label className={styles['intelligence-control__label']} title={t('KNOUX task/output policy; model-native reasoning effort is shown only when supported', 'سياسة KNOUX للمهمة والمخرجات؛ يُعرض جهد الاستدلال الأصلي للنموذج فقط عند دعمه')}>{t('PROFILE / EFFORT', 'الملف / الجهد')}</label>
          <select
            className={styles['intelligence-control__select']}
            aria-label={t('PROFILE / EFFORT', 'الملف / الجهد')}
            value={state.ai.generationProfile}
            onChange={(e) => dispatch({ type: 'ai/profile', profile: e.target.value as GenerationProfile })}
          >
            <option value="FAST">Fast</option>
            <option value="BALANCED">Balanced</option>
            <option value="DEEP">Deep</option>
            <option value="MAX">Max</option>
          </select>
        </div>

        {/* Agent · Skills · Connectors: one instrument shape, three real selections */}
        {MARKET_CONTROLS.map((control) => (
          <div key={control.id} className={styles['intelligence-control']}>
            <label className={styles['intelligence-control__label']}>{t(control.label[0], control.label[1])}</label>
            <button
              ref={(node) => { panelTriggers.current[control.id] = node; }}
              type="button"
              className={styles['intelligence-control__button']}
              data-selector={control.id}
              aria-haspopup="dialog"
              aria-expanded={panelOpen && activePanel === control.id}
              aria-controls={activePanel === control.id ? `${panelId}-${control.id}` : undefined}
              onClick={() => {
                if (activePanel !== control.id) setActivePanel(control.id);
                setPanelOpen(activePanel === control.id ? !panelOpen : true);
              }}
            >
              {control.value() ?? t(control.fallback[0], control.fallback[1])}
            </button>
          </div>
        ))}
      </div>

      {/* One shared viewport-bound overlay; selections stay in canonical state. */}
      {activePanel && (
        <AnchoredPopover
          open={panelOpen}
          getAnchor={() => panelTriggers.current[activePanel] ?? null}
          onClose={() => setPanelOpen(false)}
          id={`${panelId}-${activePanel}`}
          label={t(MARKET_CONTROLS.find((control) => control.id === activePanel)?.label[0] ?? 'Selection', 'الاختيار')}
          className={styles['intelligence-panel']}
          preferredWidth={720}
        >
          <button type="button" className={styles['intelligence-panel__close']} onClick={() => setPanelOpen(false)}>
            {t('Close selector', 'إغلاق المحدد')}
          </button>
          <SectionedMarketplace {...(marketplaceSupportsSection ? { section: PANEL_SECTION[activePanel] } : {})} />
        </AnchoredPopover>
      )}
    </div>
  );
}
