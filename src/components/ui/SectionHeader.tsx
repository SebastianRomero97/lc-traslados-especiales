interface SectionHeaderProps {
  tag: string;
  title: string;
  description?: string;
  centered?: boolean;
  id?: string;
}

export function SectionHeader({ tag, title, description, centered = true, id }: SectionHeaderProps) {
  return (
    <div className={`lp-section-header${centered ? ' lp-section-header--center' : ''}`}>
      <span className="lp-eyebrow">{tag}</span>
      <h2 className="lp-section-title" id={id}>
        {title}
      </h2>
      {description && <p className="lp-section-desc">{description}</p>}
    </div>
  );
}
