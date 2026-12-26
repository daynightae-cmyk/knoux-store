'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { BuildSessionState } from '@/lib/build/session';

/* Mirrors ANONYMOUS_SESSION in session.ts without importing that server module:
   session.ts reads next/headers, which a client component cannot depend on.
   The value is the closed default (no session, no read); the layout always
   supplies the server-proven state over it. */
const ANONYMOUS: BuildSessionState = { authenticated: false, operator: false, canRead: false };

const BuildSessionContext = createContext<BuildSessionState>(ANONYMOUS);

/**
 * The server-proven session facts for this request, available to every Build
 * client component. Components use it to avoid firing requests the guards are
 * certain to refuse; it never grants access to anything.
 */
export function BuildSessionProvider({
  session,
  children,
}: {
  session: BuildSessionState;
  children: ReactNode;
}) {
  return <BuildSessionContext.Provider value={session}>{children}</BuildSessionContext.Provider>;
}

export function useBuildSession(): BuildSessionState {
  return useContext(BuildSessionContext);
}

/**
 * The verification runner is operator-only on the server
 * (`KNOUX_BUILD_OPERATOR_IDS`). Client surfaces show this condition instead of
 * firing a request the guard is certain to answer 403.
 */
export const OPERATOR_REQUIRED = {
  en: 'Verification requires operator authorization (KNOUX_BUILD_OPERATOR_IDS).',
  ar: 'التحقق يتطلب صلاحية مشغّل (KNOUX_BUILD_OPERATOR_IDS).',
} as const;
