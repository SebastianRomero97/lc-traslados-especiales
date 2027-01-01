'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { team } from '@/data/landing.data';

export function Team() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  const cardStep = useCallback(() => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>('.lp-team-card');
    if (!track || !card) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
    return card.offsetWidth + gap;
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const step = cardStep();
      if (!step) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      const index =
        track.scrollLeft >= maxScroll - 4 ? team.length - 1 : Math.round(track.scrollLeft / step);
      setActive(Math.min(team.length - 1, Math.max(0, index)));
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, [cardStep]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.min(team.length - 1, Math.max(0, index));
    track.scrollTo({ left: clamped * cardStep(), behavior: 'smooth' });
    setActive(clamped);
  };

  return (
    <section className="lp-section" id="nosotros" aria-labelledby="equipo-title">
      <div className="lp-container">
        <SectionHeader
          id="equipo-title"
          tag="Nuestro equipo"
          title="Quiénes cuidan a tu hijo"
          description="Profesionales capacitados y comprometidos con el bienestar de cada niño."
        />
      </div>

      <div className="lp-container team">
        <ul className="lp-team__track" ref={trackRef} aria-label="Equipo de LC">
          {team.map((member) => (
            <li className="lp-team-card" key={member.id} style={{ backgroundColor: member.tone }}>
              {member.photo ? (
                <Image
                  src={member.photo}
                  alt={`${member.name}, ${member.role}`}
                  fill
                  sizes="290px"
                  className="lp-team-card__photo"
                />
              ) : (
                <span className="lp-team-card__placeholder" aria-hidden="true">
                  Foto
                </span>
              )}
              <span className="lp-team-card__shade" style={{ '--tone': member.tone } as CSSProperties} />
              <span className="lp-team-card__info">
                <span className="lp-team-card__name">{member.name}</span>
                <span className="lp-team-card__role">{member.role}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="lp-team__controls">
          <button
            type="button"
            className="lp-team__arrow"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Ver anterior"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M15 9H3m5-5L3 9l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="lp-team__dots">
            {team.map((member, index) => (
              <button
                type="button"
                key={member.id}
                className={`lp-team__dot${index === active ? ' lp-team__dot--active' : ''}`}
                onClick={() => goTo(index)}
                aria-label={`Ir a ${member.name}`}
                aria-current={index === active}
              />
            ))}
          </div>
          <button
            type="button"
            className="lp-team__arrow lp-team__arrow--next"
            onClick={() => goTo(active + 1)}
            disabled={active === team.length - 1}
            aria-label="Ver siguiente"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M3 9h12m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
