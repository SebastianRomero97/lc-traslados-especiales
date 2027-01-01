import Image from 'next/image';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal } from '@/components/ui/Reveal';
import { features } from '@/data/landing.data';
import { aboutPhotos } from '@/data/about.data';

export function About() {
  return (
    <section className="lp-section lp-section--dark lp-about" id="nosotros" aria-labelledby="nosotros-title">
      <div className="lp-container">
        <div className="lp-about__head">
          <SectionHeader
            id="nosotros-title"
            index="02"
            tag="Nosotros"
            title="Especialistas en traslados para niños"
          />
          <Reveal as="p" className="lp-about__text" delay={200}>
            Somos una empresa dedicada y especializada en el traslado de niños, cada viaje está
            pensado para brindar contención, seguridad y tranquilidad a las familias.
          </Reveal>
        </div>
      </div>

      <div className="lp-about__gallery" role="list" aria-label="Nuestras unidades">
        {aboutPhotos.map((photo, index) => (
          <Reveal
            as="figure"
            variant="curtain"
            className={`lp-about__photo lp-about__photo--${index + 1}`}
            delay={index * 120}
            key={photo.src}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 900px) 80vw, 40vw"
              className="lp-about__img"
            />
          </Reveal>
        ))}
      </div>

      <div className="lp-container">
        <ul className="lp-features">
          {features.map((feature, index) => (
            <Reveal as="li" className="lp-feature" key={feature.title} delay={index * 80}>
              <span className="lp-feature__dot" aria-hidden="true" />
              <h3 className="lp-feature__title">{feature.title}</h3>
              <p className="lp-feature__text">{feature.description}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
