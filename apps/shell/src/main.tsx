import { startMockApi } from "@jawagsac/api/mocks";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { initRemotes } from "./remotes";
import { routes } from "./routes";
import "./index.css";

// No real backend: the shell's page runs the mock API (MSW), and its service
// worker also answers the requests made by the remotes' code on this page.
await startMockApi();

initRemotes();

const router = createBrowserRouter(routes);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
