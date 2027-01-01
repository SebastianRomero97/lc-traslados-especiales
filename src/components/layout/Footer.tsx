import Link from 'next/link';
import { footerNavLinks, siteConfig } from '@/config/site.config';
import { Logo } from './Logo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="lp-footer">
      <div className="lp-container">
        <div className="lp-footer__grid">
          <div className="lp-footer__brand">
            <Logo variant="footer" />
            <p className="lp-footer__tagline">{siteConfig.tagline}</p>
          </div>

          <nav className="lp-footer__links" aria-label="Navegación del pie">
            <h2 className="lp-footer__heading">Navegación</h2>
            <ul>
              {footerNavLinks.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith('/') ? (
                    <Link href={link.href}>{link.label}</Link>
                  ) : (
                    <a href={link.href}>{link.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="lp-footer__bottom">
          &copy; {year} {siteConfig.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
