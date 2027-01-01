'use client';

import Link from 'next/link';
import { navLinks } from '@/config/site.config';
import { useMobileNav } from '@/hooks/useMobileNav';
import { useScrollHeader } from '@/hooks/useScrollHeader';
import { Logo } from './Logo';

export function Header() {
  const isScrolled = useScrollHeader();
  const { isOpen, toggle, close } = useMobileNav();
  const links = navLinks.filter((link) => !link.isCta && !link.isAccess);
  const access = navLinks.find((link) => link.isAccess);
  const cta = navLinks.find((link) => link.isCta);

  return (
    <>
      <header className={`lp-header${isScrolled ? ' lp-header--scrolled' : ''}`} id="inicio">
        <div className="lp-container lp-header__inner">
          <Logo />

          <nav className={`lp-nav${isOpen ? ' lp-nav--open' : ''}`} id="nav" aria-label="Principal">
            <ul className="lp-nav__list">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="lp-nav__link" onClick={close}>
                    {link.label}
                  </a>
                </li>
              ))}
              {access && (
                <li className="lp-nav__cta-mobile">
                  <Link href={access.href} className="lp-nav__link lp-nav__access-mobile" onClick={close}>
                    {access.label}
                  </Link>
                </li>
              )}
              {cta && (
                <li className="lp-nav__cta-mobile">
                  <a href={cta.href} className="lp-btn lp-btn--primary lp-btn--full" onClick={close}>
                    {cta.label}
                  </a>
                </li>
              )}
            </ul>
          </nav>

          <div className="lp-header__actions">
            {access && (
              <Link href={access.href} className="lp-header__access">
                {access.label}
              </Link>
            )}
            {cta && (
              <a href={cta.href} className="lp-btn lp-btn--primary lp-btn--sm lp-header__cta">
                {cta.label}
              </a>
            )}
            <button
              className="lp-nav-toggle"
              onClick={toggle}
              aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isOpen}
              aria-controls="nav"
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`lp-nav-overlay${isOpen ? ' lp-nav-overlay--visible' : ''}`}
        onClick={close}
        aria-hidden="true"
      />
    </>
  );
}
