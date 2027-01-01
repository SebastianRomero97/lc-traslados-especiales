'use client';

import { useEffect, useRef, useState } from 'react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { steps } from '@/data/landing.data';

/** Escenario de la ruta en escritorio: 1280 × 520. Los nodos se ubican en % de ese escenario. */
const STAGE = { w: 1280, h: 520 };
const NODES = [
  { x: 190, y: 200, side: 'top' },
  { x: 500, y: 340, side: 'bottom' },
  { x: 850, y: 200, side: 'top' },
  { x: 1110, y: 340, side: 'bottom' },
] as const;
const ROAD =
  'M0 200 H190 C310 200 380 340 500 340 C640 340 710 200 850 200 C960 200 1000 340 1110 340 H1280';

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const vanRef = useRef<SVGGElement>(null);
  const stopsRef = useRef<number[]>([]);
  const [reached, setReached] = useState(-1);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    if (!section || !path) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReached(steps.length - 1);
      return;
    }
    setAnimated(true);

    const total = path.getTotalLength();
    // Largo de la ruta en el que queda cada parada (punto más cercano al nodo)
    stopsRef.current = NODES.map((node) => {
      let best = 0;
      let bestDist = Infinity;
      for (let l = 0; l <= total; l += 4) {
        const p = path.getPointAtLength(l);
        const d = (p.x - node.x) ** 2 + (p.y - node.y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = l;
        }
      }
      return best / total;
    });

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 cuando la sección entra por abajo, 1 cuando su final pasa el centro de la pantalla
      const raw = (vh * 0.85 - rect.top) / (rect.height + vh * 0.1);
      const progress = Math.min(1, Math.max(0, raw));
      section.style.setProperty('--road-progress', progress.toFixed(4));

      path.style.strokeDashoffset = String(1 - progress);
      const len = progress * total;
      const point = path.getPointAtLength(len);
      const ahead = path.getPointAtLength(Math.min(total, len + 1));
      const angle = (Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180) / Math.PI;
      vanRef.current?.setAttribute(
        'transform',
        `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
      );

      let idx = -1;
      stopsRef.current.forEach((stop, i) => {
        if (progress >= stop - 0.02) idx = i;
      });
      setReached(idx);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`lp-section lp-how${animated ? ' lp-how--animated' : ''}`}
      id="como-funciona"
      aria-labelledby="como-title"
    >
      <div className="lp-container">
        <SectionHeader
          id="como-title"
          index="03"
          tag="Proceso"
          title="¿Cómo funciona?"
          description="Empezar es simple. En pocos pasos tu hijo ya tendrá su traslado asegurado."
          centered
        />

        <ol className="lp-road" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}>
          <svg className="lp-road__svg" viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} aria-hidden="true">
            <path d={ROAD} className="lp-road__track" />
            <path d={ROAD} className="lp-road__lane" />
            <path
              d={ROAD}
              ref={pathRef}
              className="lp-road__drawn"
              pathLength={1}
              style={{ strokeDasharray: 1, strokeDashoffset: animated ? 1 : 0 }}
            />
            <g ref={vanRef} className="lp-road__van" transform="translate(0 200)">
              <g transform="translate(-22 -26)">
                <rect x="0" y="4" width="44" height="22" rx="6" className="lp-van__body" />
                <path d="M30 4 h6 a8 8 0 0 1 8 8 v4 h-14 z" className="lp-van__glass" />
                <rect x="5" y="8" width="9" height="7" rx="1.5" className="lp-van__glass" />
                <rect x="17" y="8" width="9" height="7" rx="1.5" className="lp-van__glass" />
                <rect x="0" y="18" width="44" height="3" className="lp-van__stripe" />
                <circle cx="11" cy="27" r="4.5" className="lp-van__wheel" />
                <circle cx="34" cy="27" r="4.5" className="lp-van__wheel" />
              </g>
            </g>
          </svg>
          <span className="lp-road__flag lp-road__flag--start" aria-hidden="true">
            Inicio
          </span>
          <span className="lp-road__flag lp-road__flag--end" aria-hidden="true">
            ¡Llegamos!
          </span>
          <span className="lp-road__rail" aria-hidden="true">
            <span className="lp-road__rail-fill" />
          </span>

          {steps.map((step, index) => {
            const node = NODES[index];
            const num = String(step.number).padStart(2, '0');
            return (
              <li
                key={step.number}
                className={`lp-road__step lp-road__step--${node.side}${index <= reached ? ' is-reached' : ''}`}
                style={{ left: pct(node.x, STAGE.w), top: pct(node.y, STAGE.h) }}
              >
                <span className="lp-road__node" aria-hidden="true">
                  {num}
                </span>
                <span className="lp-road__text">
                  <span className="lp-road__num">Paso {num}</span>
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
