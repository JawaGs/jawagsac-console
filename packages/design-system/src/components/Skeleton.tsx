import type { HTMLAttributes } from "react";
import { cx } from "./cx";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Tailwind width/height classes, e.g. "h-4 w-32". */
  className?: string;
}

/**
 * Placeholder shape while content loads. Decorative: hidden from assistive
 * tech, so the loading container must announce its own state (aria-busy or a
 * status message). The pulse is disabled for users who prefer reduced motion.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cx("rounded-md bg-surface-raised motion-safe:animate-pulse", className ?? "h-4 w-full")}
      {...props}
    />
  );
}
