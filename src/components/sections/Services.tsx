import { SectionHeader } from '@/components/ui/SectionHeader';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { Reveal } from '@/components/ui/Reveal';
import { services } from '@/data/landing.data';

const iconById: Record<string, string> = {
  personalizado: 'person',
  contencion: 'van',
  destinos: 'pin',
  rutas: 'route',
};

export function Services() {
  return (
    <section className="lp-section lp-services" id="servicios" aria-labelledby="servicios-title">
      <div className="lp-container lp-services__grid">
        <div className="lp-services__intro">
          <SectionHeader
            id="servicios-title"
            index="01"
            tag="Servicios"
            title="Traslados pensados para cada niño"
            description="Llevamos a cada niño con el cuidado, la paciencia y la seguridad que él y su familia necesitan."
          />
        </div>

        <ol className="lp-services__list">
          {services.map((service, index) => (
            <Reveal as="li" className="lp-service" key={service.id} delay={index * 90}>
              <span className="lp-service__num">{String(index + 1).padStart(2, '0')}</span>
              <span className="lp-service__icon">
                <ServiceIcon name={iconById[service.id] ?? 'person'} />
              </span>
              <div className="lp-service__body">
                <h3 className="lp-service__title">{service.title}</h3>
                <p className="lp-service__text">{service.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
