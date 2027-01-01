import { Reveal } from '@/components/ui/Reveal';

interface SectionHeaderProps {
  tag: string;
  title: string;
  description?: string;
  centered?: boolean;
  id?: string;
  /** Número de sección, estilo editorial (01, 02…) */
  index?: string;
}

export function SectionHeader({
  tag,
  title,
  description,
  centered = false,
  id,
  index,
}: SectionHeaderProps) {
  return (
    <div className={`lp-section-header${centered ? ' lp-section-header--center' : ''}`}>
      <Reveal as="p" className="lp-eyebrow">
        {index && <span className="lp-eyebrow__index">{index}</span>}
        {tag}
      </Reveal>
      <Reveal as="h2" variant="line" className="lp-section-title" delay={80} id={id}>
        <span>{title}</span>
      </Reveal>
      {description && (
        <Reveal as="p" className="lp-section-desc" delay={160}>
          {description}
        </Reveal>
      )}
    </div>
  );
}
