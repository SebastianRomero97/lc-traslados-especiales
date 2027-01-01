import Image from 'next/image';
import { siteConfig } from '@/config/site.config';

interface LogoProps {
  variant?: 'header' | 'footer';
}

export function Logo({ variant = 'header' }: LogoProps) {
  const { brandName, name } = siteConfig;
  // Escudo sin el texto curvo: a 38px el texto no se lee
  const logoSrc = '/logo-lc-escudo.png';

  if (variant === 'footer') {
    return (
      <a href="#inicio" className="lp-logo lp-logo--footer" aria-label={`${name}, volver al inicio`}>
        <Image src={logoSrc} alt="" width={35} height={44} className="lp-logo__image" />
        <span className="lp-logo__title">LC Traslados</span>
      </a>
    );
  }

  return (
    <a href="#inicio" className="lp-logo" aria-label={`${name}, volver al inicio`}>
      <Image src={logoSrc} alt="" width={30} height={38} className="lp-logo__image" priority />
      <span className="lp-logo__text">{brandName}</span>
    </a>
  );
}
