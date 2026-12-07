import { defineConfig, devices } from "@playwright/test";

/**
 * Local run (default): starts the three production builds with `vite preview`
 * on 4173 (shell), 4174 (inventory) and 4175 (orders). Build first with
 * `pnpm build` (turbo does it for `pnpm test:e2e`).
 *
 * Production run: BASE_URL=https://<shell-url> pnpm test:e2e:prod
 */
const baseURL = process.env.BASE_URL ?? "http://localhost:4173";
const local = !process.env.BASE_URL;

const preview = (app: string, port: number) => ({
  command: `pnpm --filter @jawagsac/${app} preview`,
  url: `http://localhost:${port}/`,
  reuseExistingServer: !process.env.CI,
  timeout: 60_000,
});

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Above the shell's own remote-load timeout (8 s): remotes come over the network.
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: local ? [preview("inventory", 4174), preview("orders", 4175), preview("shell", 4173)] : undefined,
});
