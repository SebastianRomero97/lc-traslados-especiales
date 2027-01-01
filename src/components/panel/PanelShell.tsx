import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getSession } from '@/lib/auth';
import {
  accessiblePanelsFor,
  defaultPanelPath,
  hasAnyRole,
  type Role,
  type SessionUser,
} from '@/lib/roles';
import { PanelFrame } from '@/components/panel/PanelFrame';

export async function requireRole(allowed: Role | Role[]): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const roles = Array.isArray(allowed) ? allowed : [allowed];
  if (!hasAnyRole(session, roles)) {
    redirect(defaultPanelPath(session));
  }

  return session;
}

export function PanelShell({
  user,
  children,
}: {
  user: SessionUser;
  /** @deprecated El título fijo se reemplazó por el selector de paneles. */
  title?: string;
  children?: ReactNode;
}) {
  return (
    <PanelFrame user={user} panels={accessiblePanelsFor(user)}>
      {children}
    </PanelFrame>
  );
}
