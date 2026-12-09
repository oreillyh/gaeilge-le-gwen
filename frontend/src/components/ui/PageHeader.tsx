import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Language of the title text: most page titles are in Irish. */
  titleLang?: string;
  description?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  titleLang = 'ga',
  description,
  children,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-1.5">
      {eyebrow && <p className="text-sm font-semibold text-accent-strong">{eyebrow}</p>}
      <h1
        lang={titleLang}
        className="font-display text-4xl leading-tight font-bold text-balance sm:text-5xl"
      >
        {title}
      </h1>
      {description && <p className="text-lg text-muted">{description}</p>}
      {children}
    </header>
  );
}
