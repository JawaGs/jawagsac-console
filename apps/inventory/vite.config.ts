import { federation } from "@module-federation/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative base: chunks resolve against the URL the remote entry was loaded
  // from, so the same build works standalone and inside a host on another origin.
  base: "./",
  server: { origin: "http://localhost:5174" },
  build: { target: "esnext" },
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: "inventory",
      filename: "remoteEntry.js",
      manifest: true,
      exposes: {
        "./App": "./src/App.tsx",
        "./Widget": "./src/Widget.tsx",
      },
      shared: {
        react: { singleton: true, requiredVersion: "^19.3.0" },
        "react-dom": { singleton: true, requiredVersion: "^19.3.0" },
        "@jawagsac/design-system": { singleton: true, requiredVersion: "^0.1.0" },
      },
    }),
  ],
});
