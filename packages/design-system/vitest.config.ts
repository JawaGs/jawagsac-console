import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import path from "node:path";
import { defineConfig, mergeConfig, type TestProjectInlineConfiguration } from "vitest/config";
import viteConfig from "./vite.config";

const configDir = path.join(import.meta.dirname, ".storybook");

// Real Chromium: <dialog>, focus and keyboard behave as in the browser (jsdom
// has no showModal()).
// A fresh object per project: Vitest names the browser instances in place.
const browser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  instances: [{ browser: "chromium" as const }],
});

// Every story is rendered and checked with axe once per theme.
const storybookProject = (theme: "light" | "dark"): TestProjectInlineConfiguration => ({
  extends: true,
  plugins: [storybookTest({ configDir, initialGlobals: { theme } })],
  test: { name: `storybook-${theme}`, browser: browser() },
});

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          // Static checks over the source files (needs Node's fs).
          extends: true,
          test: { name: "source", include: ["src/**/*.node.test.ts"], environment: "node" },
        },
        {
          extends: true,
          test: {
            name: "unit",
            include: ["src/**/*.test.{ts,tsx}"],
            exclude: ["src/**/*.node.test.ts"],
            setupFiles: ["./src/test/setup.ts"],
            browser: browser(),
          },
        },
        storybookProject("light"),
        storybookProject("dark"),
      ],
    },
  }),
);
