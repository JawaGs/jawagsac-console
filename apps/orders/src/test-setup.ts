import "@testing-library/jest-dom/vitest";
import { handlers } from "@jawagsac/api/mocks/handlers";
import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";

// The same typed handlers the browser demo uses, answering in Node.
export const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

// jsdom has no <dialog> modal API. Minimal stand-in so the Orders detail flow
// can be tested here; real modality is tested in the design system (Chromium).
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute("open");
};
