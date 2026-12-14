'use client';

import { useState, type ReactElement } from 'react';
import type { NormalizedModel, ProviderHealth } from '@/lib/ai/types';
import type { GenerationProfile } from '@/lib/build/profile';
import { resolveRouteCopy } from '@/lib/i18n/route-copy';
import { useSiteLanguage } from '@/lib/i18n/use-language';
import { useBuildWorkspace } from '../workspace/KnouxBuildWorkspace';
import { ComposerModelPicker } from './ComposerModelPicker';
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

  const selectedModel = state.ai.modelId && state.ai.providerId
    ? { providerId: state.ai.providerId, modelId: state.ai.modelId }
    : null;

  const selectedAgent = state.marketplace?.selectedAgent;
  const selectedSkill = state.marketplace?.selectedSkill;
  const selectedTools = state.marketplace?.selectedConnectorTools || [];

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
            value={state.ai.generationProfile}
            onChange={(e) => dispatch({ type: 'ai/profile', profile: e.target.value as GenerationProfile })}
          >
            <option value="FAST">Fast</option>
            <option value="BALANCED">Balanced</option>
            <option value="DEEP">Deep</option>
            <option value="MAX">Max</option>
          </select>
        </div>

        {/* Agent Selector */}
        <div className={styles['intelligence-control']}>
          <label className={styles['intelligence-control__label']}>{t('AGENT', 'الوكيل')}</label>
          <button
            type="button"
            className={styles['intelligence-control__button']}
            onClick={() => setActivePanel(activePanel === 'agent' ? null : 'agent')}
          >
            {selectedAgent ? selectedAgent.display_name : t('Select Agent', 'اختر وكيلاً')}
          </button>
        </div>

        {/* Skills */}
        <div className={styles['intelligence-control']}>
          <label className={styles['intelligence-control__label']}>{t('SKILLS', 'المهارات')}</label>
          <button
            type="button"
            className={styles['intelligence-control__button']}
            onClick={() => setActivePanel(activePanel === 'skills' ? null : 'skills')}
          >
            {selectedSkill ? selectedSkill.name : t('Add Skills', 'أضف مهارات')}
          </button>
        </div>

        {/* Connectors */}
        <div className={styles['intelligence-control']}>
          <label className={styles['intelligence-control__label']}>{t('CONNECTORS', 'الموصلات')}</label>
          <button
            type="button"
            className={styles['intelligence-control__button']}
            onClick={() => setActivePanel(activePanel === 'connectors' ? null : 'connectors')}
          >
            {selectedTools.length > 0 ? `${selectedTools.length} ${t('tools', 'أداة')}` : t('Connect', 'ربط')}
          </button>
        </div>
      </div>

      {/* Expandable Panels */}
      {activePanel && (
        <div className={styles['intelligence-panel']}>
          <SectionedMarketplace {...(marketplaceSupportsSection ? { section: PANEL_SECTION[activePanel] } : {})} />
        </div>
      )}
    </div>
  );
}
