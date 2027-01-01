import { SectionHeader } from '@/components/ui/SectionHeader';
import { faqs } from '@/data/landing.data';

export function Faq() {
  return (
    <section className="lp-section lp-section--alt" id="preguntas" aria-labelledby="faq-title">
      <div className="lp-container">
        <SectionHeader id="faq-title" tag="Preguntas frecuentes" title="Resolvemos tus dudas" />
        <dl className="lp-faq">
          {faqs.map((faq) => (
            <div className="lp-faq__item" key={faq.question}>
              <dt className="lp-faq__q">{faq.question}</dt>
              <dd className="lp-faq__a">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
