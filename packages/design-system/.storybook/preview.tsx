import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/react-vite";
import "./storybook.css";

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  tags: ["autodocs"],
  parameters: {
    // Every story runs axe; any violation fails the test run (locally and in CI).
    a11y: { test: "error" },
    controls: { expanded: true },
    layout: "padded",
  },
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: { title: "Theme", icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light" },
  decorators: [
    // Same mechanism as the apps: the theme is a data-theme attribute on <html>.
    (Story, { globals }) => {
      document.documentElement.dataset.theme = globals.theme === "dark" ? "dark" : "light";
      return (
        <div className="bg-canvas p-4 text-text">
          <Story />
        </div>
      );
    },
  ],
});
