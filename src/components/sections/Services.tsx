import { SectionHeader } from '@/components/ui/SectionHeader';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { services } from '@/data/landing.data';

export function Services() {
  return (
    <section className="lp-section lp-section--alt" id="servicios" aria-labelledby="servicios-title">
      <div className="lp-container">
        <SectionHeader
          id="servicios-title"
          tag="Servicios"
          title="Traslados pensados para cada niño"
          description="Llevamos a cada niño con el cuidado, la paciencia y la seguridad que él y su familia necesitan."
        />
        <div className="lp-services-grid">
          {services.map((service) => (
            <article className="lp-service-card" key={service.id}>
              <span className="lp-service-card__icon">
                <ServiceIcon name={service.icon} />
              </span>
              <h3 className="lp-service-card__title">{service.title}</h3>
              <p className="lp-service-card__text">{service.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
