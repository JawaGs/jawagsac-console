import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

/**
 * Starts the mock API in the current page. Call it once, from the page entry
 * point (the shell, or a remote running standalone), and await it before
 * rendering. Remotes loaded into the shell must not call it: the shell's
 * worker already answers their requests, because a service worker intercepts
 * every request made by the page it controls, whichever script made it.
 */
export async function startMockApi(options: { workerUrl?: string } = {}) {
  const worker = setupWorker(...handlers);
  await worker.start({
    serviceWorker: { url: options.workerUrl ?? "/mockServiceWorker.js" },
    // Only /api is mocked; everything else (assets, remote manifests) goes to the network.
    onUnhandledFrame: "bypass",
    quiet: true,
  });
  return worker;
}
