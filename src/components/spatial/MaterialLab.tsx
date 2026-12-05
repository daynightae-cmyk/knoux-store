'use client';

import { AtelierLab } from '@/components/creative/AtelierLab';
import type { CreativeMaterialDiscipline } from '@/data/services-field';

/**
 * MaterialLab is the full AtelierLab.
 *
 * The disciplines arrive as a prop: the browser draws the material field from
 * the projection the server read, not from the services catalogue.
 */
export function MaterialLab({ disciplines }: { disciplines: readonly CreativeMaterialDiscipline[] }) {
  return <AtelierLab disciplines={disciplines} />;
}
