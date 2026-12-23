/**
 * Arabic labels for the 20 real role keys found in
 * `src/lib/market-agents/registry/agents/*.json`.
 *
 * One shared map for the directory, the agent profile, Workflows and Studio
 * (contract E1/E2): a raw snake_case key is never rendered on any screen, and
 * a role that is missing from this map falls back to a neutral Arabic label
 * instead of echoing the key.
 */
export const ROLE_LABELS: Readonly<Record<string, string>> = {
  '3d_art_direction': 'إدارة فنية ثلاثية الأبعاد',
  '3d_asset_creation': 'إنشاء أصول ثلاثية الأبعاد',
  'technical_architecture': 'معمارية تقنية',
  'brand_identity': 'هوية العلامة',
  'code_review': 'مراجعة الكود',
  'content_writing': 'كتابة المحتوى',
  'design_system_engineering': 'هندسة أنظمة التصميم',
  'coordinator': 'تنسيق وإدارة',
  'frontend_engineering': 'هندسة الواجهات',
  'fullstack_engineering': 'هندسة متكاملة',
  'motion_design': 'تصميم الحركة',
  'task_planning': 'تخطيط المهام',
  'research': 'بحث',
  'security_review': 'مراجعة أمنية',
  'product_strategy': 'استراتيجية المنتج',
  'test_engineering': 'هندسة الاختبار',
  'visual_design': 'التصميم البصري',
  'ux_research': 'أبحاث تجربة المستخدم',
  'visual_quality_assurance': 'ضمان الجودة البصرية',
  'web_assembly': 'تجميع الويب',
};

export const UNCLASSIFIED_ROLE = 'دور غير مصنّف';

/** Normalise a registry role key so lookups tolerate case and separators. */
export function normaliseRoleKey(role: string): string {
  return role.trim().toLowerCase().replace(/[\s-]+/g, '_');
}

/** Arabic label for a registry role key. Never returns snake_case. */
export function roleLabel(role: string | null | undefined): string {
  if (!role) return UNCLASSIFIED_ROLE;
  return ROLE_LABELS[normaliseRoleKey(role)] ?? UNCLASSIFIED_ROLE;
}

/** True when the role key has a curated Arabic label. */
export function hasRoleLabel(role: string): boolean {
  return normaliseRoleKey(role) in ROLE_LABELS;
}
