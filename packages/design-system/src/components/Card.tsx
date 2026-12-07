import type { HTMLAttributes, ReactNode } from "react";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  /** Small text above the title, e.g. which team owns the content. */
  eyebrow?: ReactNode;
  actions?: ReactNode;
  /** Heading level of the title. Use "h1" when the card is the main content of a page. */
  titleAs?: "h1" | "h2" | "h3";
}

export function Card({ title, eyebrow, actions, titleAs: Title = "h2", children, className = "", ...props }: CardProps) {
  return (
    <section
      className={`rounded-lg border border-border bg-surface p-5 text-text shadow-sm ${className}`}
      {...props}
    >
      {(title || eyebrow || actions) && (
        <header className="mb-3 flex items-start justify-between gap-4">
          <div>
            {eyebrow && <p className="text-xs font-medium uppercase tracking-wide text-muted">{eyebrow}</p>}
            {title && <Title className="text-base font-semibold">{title}</Title>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}
