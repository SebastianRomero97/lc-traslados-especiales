import Image from 'next/image';
import { Button } from '@/components/ui/Button';

export function Hero() {
  return (
    <section className="lp-hero" aria-labelledby="hero-title">
      <div className="lp-hero__media" aria-hidden="true">
        <Image
          src="/master1.png"
          alt=""
          fill
          priority
          sizes="(max-width: 900px) 100vw, 60vw"
          className="lp-hero__photo"
        />
        <span className="lp-hero__fade lp-hero__fade--left" />
        <span className="lp-hero__fade lp-hero__fade--top" />
        <span className="lp-hero__fade lp-hero__fade--bottom" />
        <span className="lp-hero__fade lp-hero__fade--right" />
      </div>
      <span className="lp-hero__warmth" aria-hidden="true" />

      <div className="lp-container lp-hero__content">
        <span className="lp-eyebrow">Traslados especiales</span>
        <h1 className="lp-hero__title" id="hero-title">
          El camino de tus hijos, <br className="lp-hero__break" />
          en buenas manos.
        </h1>
        <p className="lp-hero__subtitle">
          Traslados puerta a puerta para niños con necesidades especiales. Conductores capacitados,
          celadoras presentes y seguimiento en tiempo real, para que solo tengas que ocuparte de tu
          hijo.
        </p>
        <div className="lp-hero__actions">
          <Button as="a" href="#contacto" variant="primary">
            Contanos sobre tu hijo
          </Button>
          <Button as="a" href="#como-funciona" variant="outline">
            Ver cómo funciona
          </Button>
        </div>
      </div>
    </section>
  );
}
