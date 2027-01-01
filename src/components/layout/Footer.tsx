import Link from 'next/link';
import { footerNavLinks, legalLinks, siteConfig } from '@/config/site.config';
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

          <div className="lp-footer__links">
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
          </div>

          <div className="lp-footer__links">
            <h2 className="lp-footer__heading">Legal</h2>
            <ul>
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="lp-footer__bottom">
          &copy; {year} {siteConfig.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
