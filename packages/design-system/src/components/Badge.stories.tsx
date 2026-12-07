import preview from "../../.storybook/preview";
import { Badge } from "./Badge";

const meta = preview.meta({
  title: "Components/Badge",
  component: Badge,
  parameters: {
    docs: {
      description: {
        component:
          "Short status label. The text must carry the meaning on its own (\"Low stock\", not just a red dot); the tone only reinforces it.",
      },
    },
  },
  args: { children: "In stock", tone: "neutral" },
  argTypes: { tone: { control: "select", options: ["neutral", "info", "success", "warning", "danger"] } },
});

export const Neutral = meta.story({ args: { children: "Draft" } });
export const Info = meta.story({ args: { tone: "info", children: "Processing" } });
export const Success = meta.story({ args: { tone: "success", children: "In stock" } });
export const Warning = meta.story({ args: { tone: "warning", children: "Low stock" } });
export const Danger = meta.story({ args: { tone: "danger", children: "Out of stock" } });
export const AllTones = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Draft</Badge>
      <Badge tone="info">Processing</Badge>
      <Badge tone="success">In stock</Badge>
      <Badge tone="warning">Low stock</Badge>
      <Badge tone="danger">Out of stock</Badge>
    </div>
  ),
});
