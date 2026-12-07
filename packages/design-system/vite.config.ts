import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Used by Storybook and by the Vitest browser tests. The package itself ships
// source; each app compiles it with its own Vite build.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
