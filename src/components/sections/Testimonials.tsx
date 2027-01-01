import { SectionHeader } from '@/components/ui/SectionHeader';
import { testimonials } from '@/data/landing.data';

const initials = (name: string) =>
  name
    .replace('.', '')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export function Testimonials() {
  return (
    <section className="lp-section lp-testimonials" id="testimonios" aria-labelledby="testimonios-title">
      <div className="lp-container">
        <SectionHeader id="testimonios-title" tag="Testimonios" title="Lo que dicen las familias" />
        <div className="lp-testimonials__grid">
          {testimonials.map((item) => (
            <figure className="lp-testimonial" key={item.id}>
              <span className="lp-testimonial__mark" aria-hidden="true">
                “
              </span>
              <blockquote className="lp-testimonial__text">“{item.text}”</blockquote>
              <figcaption className="lp-testimonial__author">
                <span className="lp-testimonial__avatar" aria-hidden="true">
                  {initials(item.author)}
                </span>
                <span>
                  <span className="lp-testimonial__name">{item.author}</span>
                  <span className="lp-testimonial__role">{item.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
