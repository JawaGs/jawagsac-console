import preview from "../../.storybook/preview";
import { TextField } from "./TextField";

const meta = preview.meta({
  title: "Components/TextField",
  component: TextField,
  parameters: {
    docs: {
      description: {
        component:
          "Text input with a visible label. `hint` and `error` are linked to the input with `aria-describedby`; `error` also sets `aria-invalid`. Use `hideLabel` only when the purpose is obvious from context (for example a search box above a table): the label is still read by screen readers.",
      },
    },
  },
  args: { label: "Search products", placeholder: "Name or SKU" },
});

export const Default = meta.story({});
export const WithHint = meta.story({ args: { hint: "Matches product name or SKU." } });
export const WithError = meta.story({ args: { label: "Quantity", defaultValue: "-3", error: "Enter a quantity of 1 or more." } });
export const Disabled = meta.story({ args: { disabled: true, defaultValue: "JW-1002" } });
export const HiddenLabel = meta.story({ args: { hideLabel: true, type: "search" } });
