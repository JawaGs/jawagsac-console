import type { HTMLAttributes } from "react";
import { cx } from "./cx";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-border bg-surface-raised text-text",
  info: "border-accent/40 bg-accent/10 text-text",
  success: "border-success/40 bg-success/10 text-text",
  warning: "border-warning/50 bg-warning/15 text-text",
  danger: "border-danger/40 bg-danger/10 text-text",
};

const dotClasses: Record<BadgeTone, string> = {
  neutral: "bg-muted",
  info: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** Short status label. The text carries the meaning; color only reinforces it. */
export function Badge({ tone = "neutral", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={cx("size-1.5 rounded-full", dotClasses[tone])} />
      {children}
    </span>
  );
}
