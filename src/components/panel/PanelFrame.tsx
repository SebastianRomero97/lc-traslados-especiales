import Image from 'next/image';
import type { ReactNode } from 'react';
import { formatRoles, type SessionUser } from '@/lib/roles';
import { LogoutButton } from '@/components/panel/LogoutButton';
import { PanelSwitcher } from '@/components/panel/PanelSwitcher';

type PanelLink = { path: string; label: string };

/**
 * Marco visual del panel (encabezado + contenido). Solo presentación:
 * la sesión y los permisos se resuelven en PanelShell.
 */
export function PanelFrame({
  user,
  panels,
  children,
}: {
  user: Pick<SessionUser, 'username' | 'roles'>;
  panels: PanelLink[];
  children?: ReactNode;
}) {
  const showSwitcher = panels.length > 1;
  const inicial = user.username.trim().charAt(0).toUpperCase() || '·';

  return (
    <div className="panel-page">
      <header className="panel-header">
        <div className="panel-header__inner">
          <div className="panel-header__brand">
            <span className="panel-header__logo" aria-hidden="true">
              <Image src="/logo-lc-escudo.png" alt="" width={26} height={33} priority />
            </span>
            <span className="panel-header__brand-name">
              <span className="panel-header__brand-full">LC Traslados Especiales</span>
              <span className="panel-header__brand-short">LC</span>
            </span>
            {showSwitcher ? (
              <PanelSwitcher panels={panels} />
            ) : (
              <p className="panel-header__panel-name">{panels[0]?.label ?? 'Panel'}</p>
            )}
          </div>
          <div className="panel-header__actions">
            <div className="panel-header__user">
              <span className="panel-header__avatar" aria-hidden="true">
                {inicial}
              </span>
              <p className="panel-header__user-text">
                <span className="panel-header__user-name">
                  <span className="sr-only">Sesión: </span>
                  {user.username}
                </span>
                <span className="panel-header__user-roles">{formatRoles(user.roles)}</span>
              </p>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="panel-main">{children}</main>
    </div>
  );
}
