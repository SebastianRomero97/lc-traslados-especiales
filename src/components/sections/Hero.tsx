import type { CSSProperties } from 'react';
import Image from 'next/image';
import { siteConfig } from '@/config/site.config';
import { heroStats } from '@/data/landing.data';
import { getWhatsAppUrl } from '@/lib/contact.utils';

export function Hero() {
  const whatsappUrl = getWhatsAppUrl(
    siteConfig.contact.whatsapp,
    siteConfig.contact.whatsappMessage,
  );

  return (
    <section className="lp-hero" aria-labelledby="hero-title">
      <div className="lp-hero__scene" aria-hidden="true">
        <div className="lp-hero__layer lp-hero__layer--base">
          <Image
            src="/master1.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="lp-hero__photo"
          />
        </div>
        {/* Copia con desenfoque horizontal: da la sensación de velocidad alrededor de la camioneta */}
        <div className="lp-hero__layer lp-hero__layer--motion">
          <Image src="/master1.png" alt="" fill sizes="100vw" className="lp-hero__photo" />
        </div>
        <span className="lp-hero__streaks" />
        <span className="lp-hero__shade" />
        <span className="lp-grain" />
      </div>

      <svg className="lp-hero__filters" width="0" height="0" aria-hidden="true" focusable="false">
        <filter id="lp-motion-blur" x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur stdDeviation="22 0" />
        </filter>
      </svg>

      <div className="lp-container lp-hero__content">
        <p className="lp-eyebrow lp-eyebrow--light lp-hero__eyebrow">LC Traslados Especiales</p>
        <h1 className="lp-hero__title" id="hero-title">
          <span className="lp-hero__line">
            <span style={{ ['--i' as string]: 0 } as CSSProperties}>Acompañamos a tu hijo</span>
          </span>{' '}
          <span className="lp-hero__line">
            <span style={{ ['--i' as string]: 1 } as CSSProperties}>
              <em>con cuidado</em> a su destino
            </span>
          </span>
        </h1>

        <div className="lp-hero__bottom">
          <div className="lp-hero__lead">
            <p className="lp-hero__subtitle">
              Traslados para niños con necesidades especiales hacia centros de terapia,
              rehabilitación y tratamiento. Conductores capacitados, rutas personalizadas y la
              tranquilidad que tu familia necesita.
            </p>
            <div className="lp-hero__actions">
              <a
                href={whatsappUrl}
                className="lp-btn lp-btn--primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Solicitar información
              </a>
              <a href="#servicios" className="lp-btn lp-btn--ghost">
                Ver servicios
              </a>
            </div>
          </div>

          <dl className="lp-hero__stats">
            {heroStats.map((stat) => (
              <div className="lp-hero__stat" key={stat.label}>
                <dt className="lp-hero__value">{stat.value}</dt>
                <dd className="lp-hero__label">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <a href="#servicios" className="lp-hero__scroll" aria-label="Bajar a servicios">
        <span />
      </a>
    </section>
  );
}
