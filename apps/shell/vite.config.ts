import { federation } from "@module-federation/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const remote = (name: string, manifestUrl: string | undefined) => {
    if (!manifestUrl) throw new Error(`Missing manifest URL for remote "${name}"`);
    return { type: "module" as const, name, entry: manifestUrl, entryGlobalName: name };
  };

  return {
    server: { origin: "http://localhost:5173" },
    build: { target: "esnext" },
    plugins: [
      react(),
      tailwindcss(),
      // Serves mockServiceWorker.js in dev and emits it in the build: the
      // deployed demo has no backend, the mock API runs in the browser.
      msw({ mode: "worker-only" }),
      federation({
        name: "shell",
        // Remotes are resolved from their mf-manifest.json at runtime, so a
        // remote can redeploy without rebuilding the shell.
        remotes: {
          inventory: remote("inventory", env.VITE_INVENTORY_MANIFEST_URL),
          orders: remote("orders", env.VITE_ORDERS_MANIFEST_URL),
        },
        // Remote types are pulled on demand (pnpm types:pull) and committed, so the
        // shell builds and typechecks without the remotes being online.
        dts: {
          generateTypes: false,
          consumeTypes: { typesOnBuild: process.env.MF_PULL_TYPES === "true", abortOnError: true },
        },
        shared: {
          react: { singleton: true, requiredVersion: "^19.3.0" },
          "react-dom": { singleton: true, requiredVersion: "^19.3.0" },
          "@jawagsac/design-system": { singleton: true, requiredVersion: "^0.2.0" },
        },
      }),
    ],
  };
});
