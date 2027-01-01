import { SectionHeader } from '@/components/ui/SectionHeader';
import { steps } from '@/data/landing.data';

/**
 * Ruta del Figma V2: escenario de 1280 × 492 px.
 * Los nodos y los textos se ubican en % de ese escenario para que escale.
 */
const STAGE = { w: 1280, h: 492 };
const nodes = [
  { x: 230, y: 180, side: 'top' },
  { x: 540, y: 316, side: 'bottom' },
  { x: 930, y: 180, side: 'top' },
  { x: 1113, y: 316, side: 'bottom' },
] as const;

const ROAD =
  'M0 180 H230 C340 180 440 316 540 316 C680 316 800 180 930 180 C1020 180 1050 316 1113 316 H1280';

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

export function HowItWorks() {
  return (
    <section className="lp-section lp-section--alt lp-how" id="como-funciona" aria-labelledby="como-title">
      <div className="lp-container">
        <SectionHeader
          id="como-title"
          tag="Proceso"
          title="¿Cómo funciona?"
          description="Empezar es simple. En pocos pasos tu hijo ya tendrá su traslado asegurado."
        />

        <ol className="lp-road" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
          <svg
            className="lp-road__svg"
            viewBox={`0 0 ${STAGE.w} ${STAGE.h}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d={ROAD} className="lp-road__edge" />
            <path d={ROAD} className="lp-road__asphalt" />
            <path d={ROAD} className="lp-road__dashes" />
          </svg>
          <span className="lp-road__label lp-road__label--start" aria-hidden="true">
            Inicio
          </span>
          <span className="lp-road__label lp-road__label--end" aria-hidden="true">
            ¡Llegamos!
          </span>

          {steps.map((step, index) => {
            const node = nodes[index];
            const num = String(step.number).padStart(2, '0');
            return (
              <li
                key={step.number}
                className={`lp-road__step lp-road__step--${node.side}`}
                style={{ left: pct(node.x, STAGE.w), top: pct(node.y, STAGE.h) }}
              >
                <span className="lp-road__node" aria-hidden="true">
                  {num}
                </span>
                <span className="lp-road__stem" aria-hidden="true" />
                <span className="lp-road__text">
                  <span className="lp-road__num">{num}</span>
                  <span className="lp-road__title">{step.title}</span>
                  <span className="lp-road__desc">{step.description}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
