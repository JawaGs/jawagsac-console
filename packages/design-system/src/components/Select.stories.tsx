import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { Select, type SelectOption, type SelectProps } from "./Select";

const categories: SelectOption[] = [
  { value: "all", label: "All categories" },
  { value: "packaging", label: "Packaging" },
  { value: "safety", label: "Safety" },
  { value: "shelving", label: "Shelving" },
  { value: "tools", label: "Tools" },
];

function StatefulSelect(props: Omit<SelectProps, "value" | "onChange">) {
  const [value, setValue] = useState("all");
  return <Select {...props} value={value} onChange={setValue} />;
}

const meta = preview.meta({
  title: "Components/Select",
  component: StatefulSelect,
  parameters: {
    docs: {
      description: {
        component:
          "Single-choice picker following the WAI-ARIA select-only combobox pattern. Keyboard: arrows, Home/End to move, Enter or Space to pick, Escape to close, Tab to pick and move on, and type a letter to jump. Controlled: pass `value` and `onChange`.",
      },
    },
    layout: "padded",
  },
  args: { label: "Category", options: categories, disabled: false, hideLabel: false },
  decorators: [
    (Story) => (
      <div className="h-72 max-w-xs">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({});
export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    const combobox = canvas.getByRole("combobox", { name: "Category" });
    await userEvent.click(combobox);
    await expect(combobox).toHaveAttribute("aria-expanded", "true");
  },
});
export const Disabled = meta.story({ args: { disabled: true } });
export const HiddenLabel = meta.story({ args: { hideLabel: true } });
