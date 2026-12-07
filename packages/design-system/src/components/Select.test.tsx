import { render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { Select, type SelectOption } from "./Select";

const options: SelectOption[] = [
  { value: "all", label: "All categories" },
  { value: "packaging", label: "Packaging" },
  { value: "safety", label: "Safety" },
  { value: "shelving", label: "Shelving" },
  { value: "tools", label: "Tools" },
];

function Harness({ onChange = () => {} }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState("all");
  return (
    <>
      <Select
        label="Category"
        options={options}
        value={value}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
      <button type="button">After</button>
    </>
  );
}

const combobox = () => screen.getByRole("combobox", { name: "Category" });
const activeOptionText = () => {
  const id = combobox().getAttribute("aria-activedescendant");
  return id ? document.getElementById(id)?.textContent : null;
};

describe("Select", () => {
  it("exposes a labelled, collapsed combobox showing the selected value", () => {
    render(<Harness />);
    expect(combobox()).toHaveAttribute("aria-expanded", "false");
    expect(combobox()).toHaveAttribute("aria-haspopup", "listbox");
    expect(combobox()).toHaveTextContent("All categories");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens with ArrowDown and highlights the selected option, keeping focus on the combobox", async () => {
    render(<Harness />);
    await userEvent.tab();
    expect(combobox()).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(combobox()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox", { name: "Category" })).toBeVisible();
    expect(activeOptionText()).toBe("All categories");
    expect(screen.getByRole("option", { name: "All categories" })).toHaveAttribute("aria-selected", "true");
    expect(combobox()).toHaveFocus();
  });

  it("moves with arrows, Home and End, and picks with Enter", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(activeOptionText()).toBe("Safety");
    await userEvent.keyboard("{End}");
    expect(activeOptionText()).toBe("Tools");
    await userEvent.keyboard("{Home}");
    expect(activeOptionText()).toBe("All categories");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("packaging");
    expect(combobox()).toHaveAttribute("aria-expanded", "false");
    expect(combobox()).toHaveTextContent("Packaging");
  });

  it("closes with Escape without changing the value", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Escape}");
    expect(combobox()).toHaveAttribute("aria-expanded", "false");
    expect(combobox()).toHaveTextContent("All categories");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("picks the highlighted option on Tab and moves focus on", async () => {
    render(<Harness />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{End}");
    await userEvent.tab();
    expect(combobox()).toHaveTextContent("Tools");
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it("jumps to options by typing their first letter, cycling on repeats", async () => {
    render(<Harness />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}s");
    expect(activeOptionText()).toBe("Safety");
    await userEvent.keyboard("s");
    expect(activeOptionText()).toBe("Shelving");
  });

  it("selects an option with the mouse", async () => {
    render(<Harness />);
    await userEvent.click(combobox());
    await userEvent.click(screen.getByRole("option", { name: "Tools" }));
    expect(combobox()).toHaveTextContent("Tools");
    expect(combobox()).toHaveFocus();
  });
});
