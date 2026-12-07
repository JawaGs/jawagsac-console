import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { Card } from "./Card";

const meta = preview.meta({
  title: "Components/Card",
  component: Card,
  parameters: {
    docs: {
      description: {
        component:
          "Groups related content. `eyebrow` is a small context line above the title (for example which team owns the content); `actions` sit on the right of the header.",
      },
    },
  },
  args: {
    title: "Stock at a glance",
    eyebrow: "From the Inventory app",
    children: <p className="text-sm text-muted">40 products tracked · 6 low on stock</p>,
  },
});

export const Default = meta.story({});
export const WithActions = meta.story({
  args: { actions: <Button size="sm">Add product</Button>, title: "Products and stock", eyebrow: "Inventory team" },
});
export const PageHeading = meta.story({ args: { titleAs: "h1", title: "Orders", eyebrow: "Orders team" } });
export const ContentOnly = meta.story({ args: { title: undefined, eyebrow: undefined } });
