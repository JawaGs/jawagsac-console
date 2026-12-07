import preview from "../../.storybook/preview";
import { Button } from "./Button";

const meta = preview.meta({
  title: "Components/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          "Use `primary` for the main action of a view (one per area), `secondary` for alternatives and `ghost` for low-emphasis actions such as toolbar buttons. Defaults to `type=\"button\"`, so it never submits a form by accident.",
      },
    },
  },
  args: { children: "Save changes", variant: "primary", size: "md", disabled: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost"] },
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
});

export const Primary = meta.story({});
export const Secondary = meta.story({ args: { variant: "secondary", children: "Cancel" } });
export const Ghost = meta.story({ args: { variant: "ghost", children: "Dark theme" } });
export const Small = meta.story({ args: { size: "sm", children: "Add product" } });
export const Disabled = meta.story({ args: { disabled: true } });
