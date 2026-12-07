import type { HTMLAttributes, ReactNode } from "react";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  /** Small text above the title, e.g. which team owns the content. */
  eyebrow?: ReactNode;
  actions?: ReactNode;
}

export function Card({ title, eyebrow, actions, children, className = "", ...props }: CardProps) {
  return (
    <section
      className={`rounded-lg border border-border bg-surface p-5 text-text shadow-sm ${className}`}
      {...props}
    >
      {(title || eyebrow || actions) && (
        <header className="mb-3 flex items-start justify-between gap-4">
          <div>
            {eyebrow && <p className="text-xs font-medium uppercase tracking-wide text-muted">{eyebrow}</p>}
            {title && <h2 className="text-base font-semibold">{title}</h2>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}
