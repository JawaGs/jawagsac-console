import { render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open details</Button>
      <Button>Behind the dialog</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Order SO-2041"
        description="Placed by Northfield Depot"
        actions={<Button onClick={() => setOpen(false)}>Done</Button>}
      >
        <p>Three items, pending shipment.</p>
      </Dialog>
    </>
  );
}

const openDialog = async () => {
  render(<Harness />);
  await userEvent.click(screen.getByRole("button", { name: "Open details" }));
  return screen.getByRole("dialog", { name: "Order SO-2041" });
};

describe("Dialog", () => {
  it("is hidden until opened", () => {
    render(<Harness />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens as a modal named by its title and described by its description", async () => {
    const dialog = await openDialog();
    expect(dialog).toBeVisible();
    expect(dialog).toHaveAccessibleDescription("Placed by Northfield Depot");
    expect(dialog.matches(":modal")).toBe(true);
  });

  it("moves focus into the dialog and keeps it there", async () => {
    const dialog = await openDialog();
    expect(dialog.contains(document.activeElement)).toBe(true);
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      // Tab cycles through the dialog's controls and the browser chrome, never the page behind.
      expect(document.activeElement === document.body || dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    await openDialog();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open details" })).toHaveFocus();
  });

  it("closes with the close button and returns focus to the trigger", async () => {
    await openDialog();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open details" })).toHaveFocus();
  });

  it("blocks pointer access to the page behind", async () => {
    await openDialog();
    const behind = screen.getByRole("button", { name: "Behind the dialog" });
    const box = behind.getBoundingClientRect();
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    expect(hit).not.toBe(behind);
  });
});
