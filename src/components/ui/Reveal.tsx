'use client';

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';

interface RevealProps {
  as?: ElementType;
  className?: string;
  /** Retraso en ms para escalonar elementos hermanos */
  delay?: number;
  /** fade (subir y aparecer), curtain (telón con clip-path), line (línea enmascarada) */
  variant?: 'fade' | 'curtain' | 'line';
  children: ReactNode;
  style?: CSSProperties;
  id?: string;
}

/**
 * Aparición al hacer scroll. Sin JS o con "reducir movimiento" el contenido se ve igual:
 * solo se oculta cuando el script confirma que puede animarlo.
 */
export function Reveal({
  as: Tag = 'div',
  className,
  delay = 0,
  variant = 'fade',
  children,
  style,
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    el.dataset.reveal = 'pending';
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.dataset.reveal = 'in';
            observer.disconnect();
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      id={id}
      className={`lp-reveal lp-reveal--${variant}${className ? ` ${className}` : ''}`}
      style={{ ...style, ['--reveal-delay' as string]: `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
