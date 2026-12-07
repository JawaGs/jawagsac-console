import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { Dialog, type DialogProps } from "./Dialog";

function DialogDemo(props: Omit<DialogProps, "open" | "onClose"> & { initiallyOpen?: boolean }) {
  const { initiallyOpen = false, ...dialogProps } = props;
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open order details</Button>
      <Dialog
        {...dialogProps}
        open={open}
        onClose={() => setOpen(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button onClick={() => setOpen(false)}>Mark as shipped</Button>
          </>
        }
      />
    </>
  );
}

const meta = preview.meta({
  title: "Components/Dialog",
  component: DialogDemo,
  parameters: {
    docs: {
      description: {
        component:
          "Modal dialog on the native `<dialog>` element: the page behind becomes inert, focus is trapped inside, Escape and the close button call `onClose`, and focus returns to the trigger. Controlled with `open` / `onClose`. Keep the title short; put details in `description` or the body.",
      },
    },
  },
  args: {
    title: "Order SO-2041",
    description: "Placed by Northfield Depot on Dec 3",
    children: <p className="text-sm">3 items · $1,280.00 · Pending shipment</p>,
  },
});

export const Closed = meta.story({});
export const Open = meta.story({
  args: { initiallyOpen: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("dialog", { name: "Order SO-2041" })).toBeVisible();
  },
});
export const WithoutDescription = meta.story({ args: { initiallyOpen: true, description: undefined } });
