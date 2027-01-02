import type { Metadata } from 'next';

/**
 * The workflows surface is a client component (`'use client'` page), which
 * cannot export metadata itself. The route's title lives here so the page
 * keeps its real name and canonical without a second metadata pass (owner
 * doc task 1.6).
 */
export const metadata: Metadata = {
  title: 'خطط سير العمل — وكلاء KNOuX',
  description:
    'خطط الطاقم الثماني المسجلة: العقد وسياسات الموافقة ومسارات التسليم من سجل وكلاء KNOuX.',
  alternates: { canonical: 'https://knoux.store/build/agents/workflows' },
};

export default function AgentWorkflowsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
