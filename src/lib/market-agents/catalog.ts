import { assetManifest as manifestJson } from './assets.generated';
import { agentRecords, seedManifest, skillRecords, templateRecords, workflowRecords } from './registry.generated';
import {
  agentRecordSchema,
  seedManifestSchema,
  skillRecordSchema,
  templateRecordSchema,
  workflowRecordSchema,
  type AgentRecord,
  type AssetManifest,
  type MarketAsset,
  type MarketCategory,
  type SeedManifest,
  type SkillRecord,
  type SkillView,
  type TemplateView,
  type WorkflowView,
} from './types';

/**
 * One validated catalogue for the whole Market + Agents surface.
 *
 * Every record is parsed with its schema once, at module load, on the server.
 * A record that fails validation is dropped and reported rather than rendered
 * half-populated — the UI must never show a card built from a broken manifest.
 */

const seed: SeedManifest = seedManifestSchema.parse(seedManifest);
export const assetManifest = manifestJson as AssetManifest;

function parseAll<T>(schema: { safeParse: (value: unknown) => { success: boolean; data?: T } }, records: unknown[]) {
  const ok: T[] = [];
  const rejected: string[] = [];
  for (const [index, record] of records.entries()) {
    const result = schema.safeParse(record);
    if (result.success && result.data) ok.push(result.data);
    else rejected.push(`record ${index}`);
  }
  return { ok, rejected };
}

const parsedTemplates = parseAll(templateRecordSchema, templateRecords);
const parsedAgents = parseAll(agentRecordSchema, agentRecords);
const parsedWorkflows = parseAll(workflowRecordSchema, workflowRecords);
const parsedSkills = parseAll(skillRecordSchema, skillRecords);

export const registryIntegrity = {
  templates: { parsed: parsedTemplates.ok.length, total: templateRecords.length, rejected: parsedTemplates.rejected },
  agents: { parsed: parsedAgents.ok.length, total: agentRecords.length, rejected: parsedAgents.rejected },
  workflows: { parsed: parsedWorkflows.ok.length, total: workflowRecords.length, rejected: parsedWorkflows.rejected },
  skills: { parsed: parsedSkills.ok.length, total: skillRecords.length, rejected: parsedSkills.rejected },
};

const packageById = new Map(seed.templatePackages.map((entry) => [entry.id, entry]));
const categoryById = new Map(seed.categories.map((entry) => [entry.id, entry]));

export const categories: MarketCategory[] = [...seed.categories].sort((a, b) => a.sortOrder - b.sortOrder);

const templates: TemplateView[] = parsedTemplates.ok.map((record) => {
  const packageEntry = packageById.get(record.id);
  const categoryId = packageEntry?.categoryId ?? '';
  const category = categoryById.get(categoryId);
  return {
    ...record,
    categoryId,
    categorySlug: category?.slug ?? 'uncategorised',
    registryStatus: packageEntry?.status ?? 'unrecorded',
  };
});

const agents: AgentRecord[] = parsedAgents.ok.map((record) => ({ ...record }));

const agentSlugById = new Map(agents.map((agent) => [agent.id, agent.slug]));

const agentNameBySlug = new Map(agents.map((agent) => [agent.slug, agent.displayName]));

const workflows: WorkflowView[] = parsedWorkflows.ok.map((record) => ({
  ...record,
  nodeCount: record.graph.nodes.length,
  agentSlugs: record.graph.nodes.map((node) => agentSlugById.get(node.agentId) ?? node.agentId),
}));

/**
 * Skill views resolve their companion agents against the live registry, so a
 * skill card shows only agents that actually exist - never an invented team.
 */
const skills: SkillView[] = parsedSkills.ok.map((raw) => {
  const record = raw as SkillRecord;
  return {
    ...record,
    agents: record.agentSlugs
      .map((slug) => ({ slug, name: agentNameBySlug.get(slug) ?? '' }))
      .filter((entry) => entry.name !== ''),
  };
});

export const catalog = {
  categories,
  templates,
  agents,
  workflows,
  skills,
  licenses: seed.licenses,
  notes: seed.notes,
  schemaVersion: seed.schemaVersion,
};

export function skillBySlug(slug: string): SkillView | null {
  return skills.find((skill) => skill.slug === slug) ?? null;
}

export function templateBySlug(slug: string): TemplateView | null {
  return templates.find((template) => template.slug === slug) ?? null;
}

export function agentBySlug(slug: string): AgentRecord | null {
  return agents.find((agent) => agent.slug === slug) ?? null;
}

export function workflowBySlug(slug: string): WorkflowView | null {
  return workflows.find((workflow) => workflow.slug === slug) ?? null;
}

export function workflowsForAgent(agent: AgentRecord): WorkflowView[] {
  return workflows.filter((workflow) => workflow.agentSlugs.includes(agent.slug));
}

export function relatedTemplates(template: TemplateView, limit = 3): TemplateView[] {
  return templates
    .filter((entry) => entry.slug !== template.slug && entry.categoryId === template.categoryId)
    .slice(0, limit);
}

export type TemplateQuery = { q?: string; category?: string; sort?: string };

export function queryTemplates({ q, category, sort }: TemplateQuery): TemplateView[] {
  const needle = (q ?? '').trim().toLowerCase();
  let result = templates.filter((template) => {
    if (category && category !== 'all' && template.categorySlug !== category) return false;
    if (!needle) return true;
    const haystack = [template.name, template.slug, template.category, ...template.technologies, ...template.frameworks].join(' ').toLowerCase();
    return haystack.includes(needle);
  });
  if (sort === 'name') result = [...result].sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === 'version') result = [...result].sort((a, b) => b.version.localeCompare(a.version));
  else result = [...result].sort((a, b) => a.name.localeCompare(b.name));
  return result;
}

export function queryAgents({ q, role }: { q?: string; role?: string }): AgentRecord[] {
  const needle = (q ?? '').trim().toLowerCase();
  return agents.filter((agent) => {
    if (role && role !== 'all' && agent.role !== role) return false;
    if (!needle) return true;
    return [agent.displayName, agent.role, agent.summary, ...agent.capabilities].join(' ').toLowerCase().includes(needle);
  });
}

export function agentRoles(): string[] {
  return [...new Set(agents.map((agent) => agent.role))].sort((a, b) => a.localeCompare(b));
}

const assetsById = new Map(assetManifest.assets.map((asset) => [asset.id, asset]));

export function asset(id: string): MarketAsset | null {
  return assetsById.get(id) ?? null;
}

export function categoryAsset(slug: string): MarketAsset | null {
  return asset(`category-${slug}`);
}

export function templateAsset(slug: string): MarketAsset | null {
  return assetsById.get(`template-${slug}`) ?? null;
}

export function agentAsset(slug: string): MarketAsset | null {
  return assetsById.get(`agent-${slug}`) ?? null;
}
