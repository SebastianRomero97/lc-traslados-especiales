import { heroStats, trustPoints } from '@/data/landing.data';

export function Trust() {
  return (
    <section className="lp-trust" aria-label="Por qué confiar en LC">
      <div className="lp-container">
        <dl className="lp-trust__stats">
          {heroStats.map((stat) => (
            <div className="lp-trust__stat" key={stat.label}>
              <dt className="lp-trust__value">{stat.value}</dt>
              <dd className="lp-trust__label">{stat.label}</dd>
            </div>
          ))}
        </dl>
        <hr className="lp-trust__rule" />
        <ul className="lp-trust__points">
          {trustPoints.map((point) => (
            <li key={point}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 6.3 4.7 9 10 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
