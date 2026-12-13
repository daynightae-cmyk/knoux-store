/**
 * Canonical Build destinations.
 *
 * Root-relative paths only: navigation never needs an environment origin and
 * cannot leak a local URL into Production. Labels and presentation stay in the
 * owning surfaces; this module owns route semantics, not a second navigation UI.
 */
export const BUILD_ROUTES = {
  entry: '/build',
  introduction: '/build?intro=1',
  workspacePreview: '/build#workspace',
  engineering: '/build/engineering',
  pipeline: '/build/pipeline',
  apps: '/build/apps',
  services: '/build/services',
  deployments: '/build/deployments',
  docs: '/build/docs',
  terminal: '/build/terminal',
  powershell: '/build/powershell',
  providers: '/build/providers',
  freeAiUniverse: '/build/free-ai-universe',
  models: '/build/ai/models',
  modelRouting: '/build/ai/router',
  aiControl: '/build/ai/control',
  proofLab: '/build/proof-lab',
  settings: '/build/settings',
  market: '/build/market',
  agents: '/build/agents',
} as const;

export type BuildRouteId = keyof typeof BUILD_ROUTES;
export type BuildRoutePath = (typeof BUILD_ROUTES)[BuildRouteId];
