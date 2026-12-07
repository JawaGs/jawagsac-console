import preview from "../../.storybook/preview";
import { Skeleton } from "./Skeleton";

const meta = preview.meta({
  title: "Components/Skeleton",
  component: Skeleton,
  parameters: {
    docs: {
      description: {
        component:
          "Placeholder shape while content loads. It is hidden from assistive tech, so the surrounding container must announce loading (for example `aria-busy` plus a \"Loading…\" status). The pulse animation is off for users who prefer reduced motion.",
      },
    },
  },
  args: { className: "h-4 w-48" },
});

export const Line = meta.story({});
export const CardPlaceholder = meta.story({
  render: () => (
    <div role="status" aria-label="Loading stock summary" className="w-72 space-y-3 rounded-lg border border-border bg-surface p-5">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-8 w-16" />
    </div>
  ),
});
