import { federation } from "@module-federation/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { defineConfig } from "vite";

const buildTime = new Date().toISOString();

export default defineConfig({
  // Relative base: chunks resolve against the URL the remote entry was loaded
  // from, so the same build works standalone and inside a host on another origin.
  base: "./",
  server: { origin: "http://localhost:5174" },
  build: { target: "esnext" },
  plugins: [
    react(),
    tailwindcss(),
    // Worker for standalone mode (inside the shell, the shell's worker answers).
    msw({ mode: "worker-only" }),
    federation({
      name: "inventory",
      filename: "remoteEntry.js",
      manifest: {
        // Stamp the build time into mf-manifest.json; the shell's Federation
        // status page shows it next to the version (metaData.buildInfo.buildVersion).
        // The plugin calls this once for the manifest (as `stats`) and once for mf-stats.json.
        additionalData: ({ stats }) => {
          const metaData = stats.metaData as { buildInfo?: Record<string, string> } | undefined;
          if (metaData?.buildInfo) metaData.buildInfo.buildTime = buildTime;
        },
      },
      exposes: {
        "./App": "./src/App.tsx",
        "./Widget": "./src/Widget.tsx",
      },
      shared: {
        react: { singleton: true, requiredVersion: "^19.3.0" },
        "react-dom": { singleton: true, requiredVersion: "^19.3.0" },
        "@jawagsac/design-system": { singleton: true, requiredVersion: "^0.2.0" },
      },
    }),
  ],
});
