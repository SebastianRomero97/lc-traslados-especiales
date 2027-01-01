import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal } from '@/components/ui/Reveal';
import { testimonials } from '@/data/landing.data';

export function Testimonials() {
  return (
    <section className="lp-section lp-testimonials" id="testimonios" aria-labelledby="testimonios-title">
      <div className="lp-container">
        <SectionHeader id="testimonios-title" index="04" tag="Testimonios" title="Lo que dicen las familias" />
        <div className="lp-quotes">
          {testimonials.map((item, index) => (
            <Reveal as="figure" className={`lp-quote lp-quote--${index + 1}`} key={item.id} delay={index * 140}>
              <span className="lp-quote__mark" aria-hidden="true">
                “
              </span>
              <blockquote className="lp-quote__text">{item.text}</blockquote>
              <figcaption className="lp-quote__author">
                <span className="lp-quote__name">{item.author}</span>
                <span className="lp-quote__role">{item.role}</span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
