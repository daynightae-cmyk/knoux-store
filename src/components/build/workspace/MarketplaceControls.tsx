'use client';

import { useCallback, useEffect, useState } from 'react';
import { useBuildWorkspace } from './KnouxBuildWorkspace';
import { toast } from 'sonner';
import styles from './marketplace-controls.module.css';

// Marketplace API types from contract
interface MarketProductSummary {
  id: string;
  slug: string;
  name: string;
  summary: string;
  category: { id: string; slug: string; name: string };
  creator: { id: string; display_name: string; avatar_url?: string };
  latest_version: string;
  price: { amount: number; currency: string } | null;
  license_rights: {
    personal_use: boolean;
    commercial_use: boolean;
    modification: boolean;
    derivative_works: boolean;
  };
  technologies: string[];
  status: 'published' | 'draft' | 'archived';
}

interface AgentDescriptor {
  id: string;
  slug: string;
  display_name: string;
  version: string;
  status: 'draft' | 'active' | 'deprecated' | 'archived';
  summary: string;
  mission: string;
  role: string;
  capabilities: string[];
  supported_task_types: string[];
  permission_level: 'read' | 'create' | 'modify' | 'sensitive';
}

interface Connector {
  id: string;
  name: string;
  description: string;
  status: 'connected' | 'disconnected' | 'error';
  permissions: string[];
  tools: Array<{ id: string; name: string; permission: string }>;
}

export function MarketplaceControls({ section }: { section?: 'agents' | 'skills' | 'connectors' }) {
  const { state, dispatch } = useBuildWorkspace();
  const [skills] = useState<MarketProductSummary[]>([]);
  const [agents, setAgents] = useState<AgentDescriptor[]>([]);
  const [connectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(section !== 'skills' && section !== 'connectors');

  // Only the Agent catalogue is implemented in this checkout. Skills and
  // Connectors deliberately report their unavailable contract instead of
  // calling invented endpoints or presenting catalogue entries as installed.
  useEffect(() => {
    if (section === 'skills' || section === 'connectors') return;
    const controller = new AbortController();
    const fetchAgents = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/build/agents', { cache: 'no-store', signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message ?? 'Agent catalogue unavailable.');
        const items = (result.items ?? []) as Array<{
          id: string; slug: string; displayName: string; version: string;
          status: AgentDescriptor['status']; summary: string; role: string;
          capabilities: string[]; permissionLevel: AgentDescriptor['permission_level'];
        }>;
        setAgents(items.map((agent) => ({
          id: agent.id,
          slug: agent.slug,
          display_name: agent.displayName,
          version: agent.version,
          status: agent.status,
          summary: agent.summary,
          mission: agent.summary,
          role: agent.role,
          capabilities: agent.capabilities,
          supported_task_types: [],
          permission_level: agent.permissionLevel,
        })));
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Agent catalogue fetch error:', error);
        toast.error('The real Agent catalogue could not be loaded');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void fetchAgents();
    return () => controller.abort();
  }, [section]);

  // Skill selection handler
  const handleSkillSelect = useCallback((skill: MarketProductSummary) => {
    dispatch({ type: 'marketplace/skill/select', skillId: skill.id, skillName: skill.name, version: skill.latest_version });
    toast.success(`Skill "${skill.name}" attached`);
  }, [dispatch]);

  // Agent selection handler
  const handleAgentSelect = useCallback((agent: AgentDescriptor) => {
    dispatch({ type: 'ai/agent/select', agentId: agent.id, agentName: agent.display_name, version: agent.version });
    toast.success(`Agent "${agent.display_name}" selected`);
  }, [dispatch]);

  return (
    <div className={styles['marketplace-controls']}>
      {(!section || section === 'skills') ? <div className={styles['marketplace-section']}>
        <h3>Skills</h3>
        <div className={styles['controls-grid']}>
          {!skills.length ? <p className={styles['empty-state']}>Marketplace Skills API is not available in this checkout. No Skill is installed or attached.</p> : null}
          {skills.map(skill => (
            <button
              key={skill.id}
              type="button"
              className={`${styles['control-card']} ${state.marketplace.selectedSkill?.id === skill.id ? styles['selected'] : ''}`}
              aria-pressed={state.marketplace.selectedSkill?.id === skill.id}
              onClick={() => handleSkillSelect(skill)}
            >
              <div className={styles['card-header']}>
                <span className={styles['badge']}>{skill.category.name}</span>
                {skill.price ? (
                  <span className={styles['price']}>{skill.price.currency} {skill.price.amount / 100}</span>
                ) : (
                  <span className={`${styles['price']} ${styles['free']}`}>FREE</span>
                )}
              </div>
              <div className={styles['card-body']}>
                <h4>{skill.name}</h4>
                <p>{skill.summary}</p>
                <div className={styles['tech-tags']}>
                  {skill.technologies.slice(0, 3).map(tech => (
                    <span key={tech} className={styles['tag']}>{tech}</span>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div> : null}

      {(!section || section === 'agents') ? <div className={styles['marketplace-section']}>
        <h3>Agents</h3>
        <div className={styles['controls-grid']}>
          {loading ? <p className={styles['empty-state']}>Reading the real Agent registry…</p> : null}
          {!loading && !agents.length ? <p className={styles['empty-state']}>No active Agent definitions were returned by the registry.</p> : null}
          {!loading && agents.length ? <p className={styles['empty-state']}>Definition-only profiles. Selecting an Agent does not claim orchestration execution.</p> : null}
          {agents.map(agent => (
            <button
              key={agent.id}
              type="button"
              className={`${styles['control-card']} ${state.marketplace.selectedAgent?.id === agent.id ? styles['selected'] : ''}`}
              aria-pressed={state.marketplace.selectedAgent?.id === agent.id}
              onClick={() => handleAgentSelect(agent)}
            >
              <div className={styles['card-header']}>
                <span className={styles['badge']}>{agent.role}</span>
                <span className={styles['status']}>{agent.status}</span>
              </div>
              <div className={styles['card-body']}>
                <h4>{agent.display_name}</h4>
                <p>{agent.mission}</p>
                <div className={styles['capabilities']}>
                  {agent.capabilities.slice(0, 2).map(cap => (
                    <span key={cap} className={styles['tag']}>{cap}</span>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div> : null}

      {(!section || section === 'connectors') ? <div className={styles['marketplace-section']}>
        <h3>Connectors</h3>
        <div className={styles['controls-grid']}>
          {!connectors.length ? <p className={styles['empty-state']}>Connector connection, discovery and tool-execution APIs are not available in this checkout. No account is connected and no tool is authorized.</p> : null}
          {connectors.map(connector => (
            <div
              key={connector.id}
              className={`${styles['control-card']} ${connector.status === 'connected' ? styles['connected'] : ''}`}
            >
              <div className={styles['card-header']}>
                <span className={styles['status-indicator']}>{connector.status}</span>
              </div>
              <div className={styles['card-body']}>
                <h4>{connector.name}</h4>
                <p>{connector.description}</p>
                <div className={styles['tools-list']}>
                  {connector.tools.map(tool => (
                    <div key={tool.id} className={styles['tool-item']}>
                      <span className={styles['tool-name']}>{tool.name}</span>
                      <span className={styles['tool-permission']}>{tool.permission}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div> : null}
    </div>
  );
}
