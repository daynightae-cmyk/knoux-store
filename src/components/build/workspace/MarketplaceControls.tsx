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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function readCollection<T>(url: string): Promise<T[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Marketplace request failed (${response.status}): ${url}`);
  const payload: unknown = await response.json();
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error(`Marketplace response did not contain a data collection: ${url}`);
  }
  return payload.data as T[];
}

export function MarketplaceControls() {
  const { state, dispatch } = useBuildWorkspace();
  const [skills, setSkills] = useState<MarketProductSummary[]>([]);
  const [agents, setAgents] = useState<AgentDescriptor[]>([]);
  const [connectors, setConnectors] = useState<Connector[]>([]);

  useEffect(() => {
    let active = true;
    const fetchMarketplaceData = async () => {
      try {
        const [loadedSkills, loadedAgents, connectorProducts] = await Promise.all([
          readCollection<MarketProductSummary>('/api/market/products?category=skills&status=published&limit=50'),
          readCollection<AgentDescriptor>('/api/agents/catalog?status=active&limit=20'),
          readCollection<MarketProductSummary>('/api/market/products?category=connectors&status=published&limit=20'),
        ]);
        const loadedConnectors = await Promise.all(connectorProducts.map(async (product) => {
          const response = await fetch(`/api/market/connectors/${product.id}/status`);
          if (!response.ok) throw new Error(`Connector status request failed (${response.status}).`);
          const connection: unknown = await response.json();
          if (!isRecord(connection) || typeof connection.connected !== 'boolean') {
            throw new Error('Connector status response is invalid.');
          }
          return {
            id: product.id,
            name: product.name,
            description: product.summary,
            status: connection.connected ? 'connected' : 'disconnected',
            permissions: Object.entries(product.license_rights)
              .filter(([, enabled]) => enabled)
              .map(([permission]) => permission),
            tools: [],
          } satisfies Connector;
        }));
        if (!active) return;
        setSkills(loadedSkills);
        setAgents(loadedAgents);
        setConnectors(loadedConnectors);
      } catch (error) {
        if (!active) return;
        console.error('Marketplace fetch error:', error);
        toast.error('Failed to load marketplace capabilities');
      }
    };

    void fetchMarketplaceData();
    return () => { active = false; };
  }, []);

  // Skill selection handler
  const handleSkillSelect = useCallback((skill: MarketProductSummary) => {
    dispatch({ type: 'marketplace/skill/select', skillId: skill.id, version: skill.latest_version });
    toast.success(`Skill "${skill.name}" attached`);
  }, [dispatch]);

  // Agent selection handler
  const handleAgentSelect = useCallback((agent: AgentDescriptor) => {
    dispatch({ type: 'ai/agent/select', agentId: agent.id, version: agent.version });
    toast.success(`Agent "${agent.display_name}" selected`);
  }, [dispatch]);

  // Connector connection handler
  const handleConnectorConnect = useCallback(async (connectorId: string) => {
    try {
      const response = await fetch(`/api/market/connectors/${connectorId}/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ redirect_uri: window.location.origin + '/build/market/oauth-callback' }),
      });
      if (!response.ok) throw new Error('Connection failed');
      const result: unknown = await response.json();
      if (!isRecord(result)) throw new Error('Connector response is invalid.');
      if (typeof result.oauth_url === 'string') {
        window.location.href = result.oauth_url;
      } else {
        toast.success('Connector connected successfully');
        const refreshConnectors = async () => {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 2000));
          setConnectors(await readCollection<Connector>('/api/market/connectors'));
        };
        void refreshConnectors().catch((error: unknown) => {
          console.error('Connector status refresh error:', error);
          toast.error('Connector connected, but its status could not be refreshed');
        });
      }
    } catch (error) {
      console.error('Connector connect error:', error);
      toast.error('Failed to connect connector');
    }
  }, []);

  return (
    <div className={styles['marketplace-controls']}>
      <div className={styles['marketplace-section']}>
        <h3>Skills</h3>
        <div className={styles['controls-grid']}>
          {skills.map(skill => (
            <button
              type="button"
              key={skill.id}
              className={`${styles['control-card']} ${state.marketplace.selectedSkill?.id === skill.id ? styles['selected'] : ''}`}
              aria-pressed={state.marketplace.selectedSkill?.id === skill.id}
              onClick={() => handleSkillSelect(skill)}
            >
              <span className={styles['card-header']}>
                <span className={styles['badge']}>{skill.category.name}</span>
                {skill.price ? (
                  <span className={styles['price']}>{skill.price.currency} {skill.price.amount / 100}</span>
                ) : (
                  <span className={`${styles['price']} ${styles['free']}`}>FREE</span>
                )}
              </span>
              <span className={styles['card-body']}>
                <strong>{skill.name}</strong>
                <span className={styles.description}>{skill.summary}</span>
                <span className={styles['tech-tags']}>
                  {skill.technologies.slice(0, 3).map(tech => (
                    <span key={tech} className={styles['tag']}>{tech}</span>
                  ))}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles['marketplace-section']}>
        <h3>Agents</h3>
        <div className={styles['controls-grid']}>
          {agents.map(agent => (
            <button
              type="button"
              key={agent.id}
              className={`${styles['control-card']} ${state.marketplace.selectedAgent?.id === agent.id ? styles['selected'] : ''}`}
              aria-pressed={state.marketplace.selectedAgent?.id === agent.id}
              onClick={() => handleAgentSelect(agent)}
            >
              <span className={styles['card-header']}>
                <span className={styles['badge']}>{agent.role}</span>
                <span className={styles['status']}>{agent.status}</span>
              </span>
              <span className={styles['card-body']}>
                <strong>{agent.display_name}</strong>
                <span className={styles.description}>{agent.mission}</span>
                <span className={styles.capabilities}>
                  {agent.capabilities.slice(0, 2).map(cap => (
                    <span key={cap} className={styles['tag']}>{cap}</span>
                  ))}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles['marketplace-section']}>
        <h3>Connectors</h3>
        <div className={styles['controls-grid']}>
          {connectors.map(connector => (
            <button
              type="button"
              key={connector.id}
              className={`${styles['control-card']} ${connector.status === 'connected' ? styles['connected'] : ''}`}
              aria-pressed={connector.status === 'connected'}
              disabled={connector.status === 'connected'}
              onClick={() => { void handleConnectorConnect(connector.id); }}
            >
              <span className={styles['card-header']}>
                <span className={styles['status-indicator']}>{connector.status}</span>
              </span>
              <span className={styles['card-body']}>
                <strong>{connector.name}</strong>
                <span className={styles.description}>{connector.description}</span>
                <span className={styles['tools-list']}>
                  {connector.tools.map(tool => (
                    <span key={tool.id} className={styles['tool-item']}>
                      <span className={styles['tool-name']}>{tool.name}</span>
                      <span className={styles['tool-permission']}>{tool.permission}</span>
                    </span>
                  ))}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
