import { defineConfig } from "vitest/config";

// Separate from vite.config.ts so unit tests don't start Module Federation.
export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
  },
});
