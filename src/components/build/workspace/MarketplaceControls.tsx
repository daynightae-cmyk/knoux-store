'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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

export function MarketplaceControls() {
  const { state, dispatch } = useBuildWorkspace();
  const [skills, setSkills] = useState<MarketProductSummary[]>([]);
  const [agents, setAgents] = useState<AgentDescriptor[]>([]);
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [_loading, setLoading] = useState(false);

  // Fetch Marketplace data
  useEffect(() => {
    const fetchMarketplaceData = async () => {
      try {
        setLoading(true);
        // Fetch Skills (Templates/Plugins)
        const skillsResponse = await fetch('/api/market/products?category=skills&status=published&limit=50');
        const skillsData = await skillsResponse.json();
        setSkills(skillsData.data || []);

        // Fetch Agents
        const agentsResponse = await fetch('/api/agents/catalog?status=active&limit=20');
        const agentsData = await agentsResponse.json();
        setAgents(agentsData.data || []);

        // Fetch Connectors
        const connectorsResponse = await fetch('/api/market/products?category=connectors&status=published&limit=20');
        const connectorsData = await connectorsResponse.json();
        // Transform to connector format
        const connectedConnectors: Connector[] = [];
        for (const product of connectorsData.data || []) {
          // Check connection state via API
          const connectionResponse = await fetch(`/api/market/connectors/${product.id}/status`);
          const connection = await connectionResponse.json();
          connectedConnectors.push({
            id: product.id,
            name: product.name,
            description: product.summary,
            status: connection.connected ? 'connected' : 'disconnected',
            permissions: product.license_rights || {},
            tools: [], // Will be populated below
          });
        }
        setConnectors(connectedConnectors);
      } catch (error) {
        console.error('Marketplace fetch error:', error);
        toast.error('Failed to load marketplace capabilities');
      } finally {
        setLoading(false);
      }
    };

    fetchMarketplaceData();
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
      const result = await response.json();
      // Redirect to OAuth if needed
      if (result.oauth_url) {
        window.location.href = result.oauth_url;
      } else {
        toast.success('Connector connected successfully');
        // Refresh connectors state
        setTimeout(() => {
          const refreshConnectors = async () => {
            const response = await fetch('/api/market/connectors');
            const data = await response.json();
            setConnectors(data.data || []);
          };
          refreshConnectors();
        }, 2000);
      }
    } catch (error) {
      console.error('Connector connect error:', error);
      toast.error('Failed to connect connector');
    }
  }, [dispatch]);

  // Render selected items as chips
  const _selectedSkillChips = useMemo(() => {
    const selected = state.marketplace.selectedSkill;
    if (!selected) return [];
    return [
      {
        id: selected.id,
        label: selected.name,
        type: 'skill',
        onRemove: () => dispatch({ type: 'marketplace/skill/clear' }),
      },
    ];
  }, [state.marketplace.selectedSkill, dispatch]);

  const _selectedAgentChip = useMemo(() => {
    const selected = state.marketplace.selectedAgent;
    if (!selected) return null;
    return {
      id: selected.id,
        label: selected.display_name,
        type: 'agent',
        onRemove: () => dispatch({ type: 'ai/agent/clear' }),
    };
  }, [state.marketplace.selectedAgent, dispatch]);

  const _selectedConnectorChips = useMemo(() => {
    const selectedTools = state.marketplace.selectedConnectorTools || [];
    return selectedTools.map(tool => ({
      id: tool.id,
        label: tool.name,
        type: 'connector-tool',
        onRemove: () => dispatch({ type: 'marketplace/connector/tool/remove', toolId: tool.id }),
      }))
      .filter(Boolean);
  }, [state.marketplace.selectedConnectorTools, dispatch]);

  return (
    <div className={styles['marketplace-controls']}>
      <div className={styles['marketplace-section']}>
        <h3>Skills</h3>
        <div className={styles['controls-grid']}>
          {skills.map(skill => (
            <div
              key={skill.id}
              className={`${styles['control-card']} ${state.marketplace.selectedSkill?.id === skill.id ? styles['selected'] : ''}`}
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
            </div>
          ))}
        </div>
      </div>

      <div className={styles['marketplace-section']}>
        <h3>Agents</h3>
        <div className={styles['controls-grid']}>
          {agents.map(agent => (
            <div
              key={agent.id}
              className={`${styles['control-card']} ${state.marketplace.selectedAgent?.id === agent.id ? styles['selected'] : ''}`}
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
            </div>
          ))}
        </div>
      </div>

      <div className={styles['marketplace-section']}>
        <h3>Connectors</h3>
        <div className={styles['controls-grid']}>
          {connectors.map(connector => (
            <div
              key={connector.id}
              className={`${styles['control-card']} ${connector.status === 'connected' ? styles['connected'] : ''}`}
              onClick={() => connector.status === 'disconnected' && handleConnectorConnect(connector.id)}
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
      </div>
    </div>
  );
}
