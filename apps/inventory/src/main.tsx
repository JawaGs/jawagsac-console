import { startMockApi } from "@jawagsac/api/mocks";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Standalone mode: the team runs and deploys Inventory on its own, without the
// shell. This page owns the mock API; inside the shell, the shell owns it.
await startMockApi({ workerUrl: `${import.meta.env.BASE_URL}mockServiceWorker.js` });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <main className="mx-auto max-w-6xl p-6">
      <App basePath="/" theme="light" user={{ name: "Standalone user", role: "Developer" }} />
    </main>
  </StrictMode>,
);
