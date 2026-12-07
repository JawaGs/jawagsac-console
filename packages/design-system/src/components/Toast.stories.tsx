import { useEffect } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { ToastProvider, useToast, type ToastOptions } from "./Toast";

function ToastDemo({ showOnMount, ...toast }: ToastOptions & { showOnMount?: boolean }) {
  const { notify } = useToast();
  useEffect(() => {
    if (showOnMount) notify({ ...toast, duration: 0 });
    // Show once per story render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Button onClick={() => notify(toast)}>Show notification</Button>;
}

const meta = preview.meta({
  title: "Components/Toast",
  component: ToastDemo,
  parameters: {
    docs: {
      description: {
        component:
          "Short, non-blocking notification. Wrap the app in `<ToastProvider>` and call `notify()` from `useToast()`. Toasts are announced politely by screen readers without moving focus, and close after `duration` ms (0 keeps them until dismissed). Don't put the only copy of important information in a toast.",
      },
    },
  },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div className="h-48">
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
  args: { title: "Order SO-2041 marked as shipped", tone: "success", showOnMount: false },
  argTypes: { tone: { control: "inline-radio", options: ["info", "success", "danger"] } },
});

export const Trigger = meta.story({});
export const Success = meta.story({ args: { showOnMount: true } });
export const Info = meta.story({ args: { showOnMount: true, tone: "info", title: "Export started", description: "We'll let you know when the file is ready." } });
export const Danger = meta.story({
  args: { showOnMount: true, tone: "danger", title: "Couldn't load orders", description: "Check your connection and try again." },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Couldn't load orders")).toBeVisible();
  },
});
