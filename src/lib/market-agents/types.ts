import { z } from 'zod';

/**
 * The Market + Agents foundation, typed against the handoff contract v1.0.0.
 *
 * Only fields that the interface can state truthfully are modelled as required.
 * Anything the source records mark as optional (pricing, ratings, download
 * counts, preview captures) is deliberately absent: the registry contains no
 * such measurements, so the UI must render an unavailable state instead of a
 * number this repository cannot prove.
 */

const licenseRights = z.object({
  personalUse: z.boolean(),
  commercialUse: z.boolean(),
  modification: z.boolean(),
  derivativeWorks: z.boolean(),
  redistribution: z.boolean(),
  resale: z.boolean(),
  attribution: z.boolean(),
  sourceDistribution: z.boolean(),
  sublicensing: z.boolean(),
  aiAssistedModification: z.boolean(),
});

const customizationSlot = z.object({
  id: z.string(),
  label: z.string(),
  type: z.string(),
  description: z.string().optional().default(''),
  defaultValue: z
    .union([z.string(), z.number(), z.boolean(), z.null()])
    .optional()
    .transform((value) => (value === undefined || value === null ? '' : String(value))),
});

export const templateRecordSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  category: z.string(),
  version: z.string(),
  author: z.string(),
  ownerType: z.string(),
  license: z.string(),
  licenseRights: licenseRights.partial().optional(),
  technologies: z.array(z.string()).default([]),
  frameworks: z.array(z.string()).default([]),
  requirements: z.record(z.string(), z.string()).optional(),
  compatibility: z.object({ frameworks: z.array(z.object({ name: z.string(), minVersion: z.string().optional() })).default([]) }).optional(),
  entryPoint: z.string().optional(),
  targetRuntime: z.string().optional(),
  documentation: z.string().optional(),
  installSteps: z.array(z.string()).default([]),
  useSteps: z.array(z.string()).default([]),
  customizationSlots: z.array(customizationSlot).default([]),
  remixPermissions: z
    .object({
      allowed: z.boolean().default(false),
      conditions: z.array(z.string()).default([]),
      attributionRequired: z.boolean().default(false),
      licenseInheritance: z.string().optional(),
    })
    .optional(),
});

export const agentRecordSchema = z.object({
  id: z.string(),
  slug: z.string(),
  displayName: z.string(),
  version: z.string(),
  status: z.string(),
  summary: z.string(),
  mission: z.string(),
  role: z.string(),
  capabilities: z.array(z.string()).default([]),
  nonGoals: z.array(z.string()).default([]),
  supportedTaskTypes: z.array(z.string()).default([]),
  toolAllowlist: z.array(z.object({ toolId: z.string(), name: z.string(), permission: z.string() })).default([]),
  permissionLevel: z.string(),
  providerRequirements: z
    .object({
      required: z.boolean(),
      categories: z.array(z.string()).default([]),
      capabilities: z.array(z.string()).default([]),
      localRuntimeOk: z.boolean().default(false),
    })
    .optional(),
  modelCapabilityRequirements: z
    .object({
      tools: z.boolean().optional(),
      structuredOutput: z.boolean().optional(),
      streaming: z.boolean().optional(),
      minContextWindow: z.number().optional(),
    })
    .optional(),
  approvalPolicy: z.object({ required: z.boolean(), approvers: z.array(z.string()).default([]), timeoutMs: z.number().optional() }).optional(),
  budgetPolicy: z.object({ maxTokensPerRun: z.number().optional(), maxCostUsdPerRun: z.number().optional(), maxDurationMs: z.number().optional() }).optional(),
  outputArtifactTypes: z.array(z.string()).default([]),
  handoffContracts: z.array(z.object({ toAgent: z.string(), requiredOutputKeys: z.array(z.string()).default([]), approvalRequired: z.boolean().default(false) })).default([]),
});

const workflowNode = z.object({
  id: z.string(),
  agentId: z.string(),
  name: z.string(),
  description: z.string().default(''),
  dependsOn: z.array(z.string()).default([]),
  approvalRequired: z.boolean().default(false),
});

export const workflowRecordSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  version: z.string(),
  description: z.string(),
  graph: z.object({ nodes: z.array(workflowNode).default([]) }),
  validationStatus: z.string().optional(),
  timeoutMs: z.number().optional(),
  completionCriteria: z.object({ requiredNodes: z.array(z.string()).default([]), allApprovalsResolved: z.boolean().optional(), noFailedNodes: z.boolean().optional() }).optional(),
});

export const seedManifestSchema = z.object({
  schemaVersion: z.string(),
  categories: z
    .array(
      z.object({
        id: z.string(),
        slug: z.string(),
        name: z.string(),
        description: z.string(),
        icon: z.string().default('grid'),
        featured: z.boolean().default(false),
        sortOrder: z.number().default(0),
      }),
    )
    .default([]),
  templatePackages: z.array(z.object({ id: z.string(), categoryId: z.string(), ownerType: z.string(), status: z.string() })).default([]),
  licenses: z.array(z.object({ id: z.string(), name: z.string(), spdxIdentifier: z.string().nullable().optional(), url: z.string().optional() })).default([]),
  notes: z.array(z.string()).default([]),
});

export type TemplateRecord = z.infer<typeof templateRecordSchema>;
export type AgentRecord = z.infer<typeof agentRecordSchema>;
export type WorkflowRecord = z.infer<typeof workflowRecordSchema>;
export type SeedManifest = z.infer<typeof seedManifestSchema>;
export type MarketCategory = SeedManifest['categories'][number];

/**
 * KNOuX Skill packs — exclusive, owner-authored procedures the marketplace
 * presents as records. A skill never claims to execute: it states its steps,
 * inputs and outputs, and which registered agents can run it.
 */
export const skillRecordSchema = z.object({
  id: z.string(),
  slug: z.string(),
  displayName: z.string(),
  version: z.string(),
  status: z.string(),
  kind: z.string(),
  summary: z.string(),
  mission: z.string(),
  role: z.string(),
  exclusivity: z.string(),
  seal: z.object({ mark: z.string(), label: z.string(), description: z.string() }),
  capabilities: z.array(z.string()).default([]),
  nonGoals: z.array(z.string()).default([]),
  steps: z.array(z.object({ n: z.string(), title: z.string(), text: z.string() })).default([]),
  inputs: z.array(z.object({ id: z.string(), label: z.string(), required: z.boolean().default(false), kind: z.string().default('text') })).default([]),
  outputs: z.array(z.object({ id: z.string(), label: z.string(), kind: z.string().default('document') })).default([]),
  agentSlugs: z
    .array(z.string())
    .default([])
    /** Agent slugs resolve against the live agent registry; a slug that fails
        the lookup is silently dropped by the catalog view. */
    .refine((slugs) => slugs.every((slug) => /^[a-z0-9_]+$/.test(slug)), {
      message: 'Agent slugs use snake_case (the registry stores agent_*.json slugs with underscores).',
    }),
  permissionLevel: z.string(),
  providerRequirements: z
    .object({
      required: z.boolean(),
      categories: z.array(z.string()).default([]),
      capabilities: z.array(z.string()).default([]),
      localRuntimeOk: z.boolean().default(false),
    })
    .optional(),
  approvalPolicy: z.object({ required: z.boolean(), approvers: z.array(z.string()).default([]), timeoutMs: z.number().optional() }).optional(),
  outputArtifactTypes: z.array(z.string()).default([]),
  compat: z.object({ buildSurfaces: z.array(z.string()).default([]) }).optional(),
});

export type SkillRecord = z.infer<typeof skillRecordSchema>;

export type SkillView = SkillRecord & {
  /** Registry-resolved agent names, so the card shows real companions only. */
  agents: Array<{ slug: string; name: string }>;
};

/** A parsed view of a template, with an honest category id resolved from the seed. */
export type TemplateView = TemplateRecord & {
  categoryId: string;
  categorySlug: string;
  registryStatus: string;
};

export type WorkflowView = WorkflowRecord & {
  nodeCount: number;
  agentSlugs: string[];
};

export type MarketAsset = {
  id: string;
  path: string;
  purpose: string;
  format: string;
  usage: string;
  alt: string;
  width?: number;
  height?: number;
};

export type AssetManifest = {
  version: string;
  generatedAt: string;
  assets: MarketAsset[];
};