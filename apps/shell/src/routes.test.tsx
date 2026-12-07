import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { routes } from "./routes";

// Remotes are loaded over the network at runtime; here we only test the shell's routing.
vi.mock("./RemoteSlot", () => ({
  RemoteSlot: ({ id, props }: { id: string; props: { basePath?: string } }) => (
    <p>
      remote {id} at {props.basePath ?? "(widget)"}
    </p>
  ),
}));

const renderAt = (path: string) => render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);

describe("shell routes", () => {
  it("renders both remote widgets on the home page", () => {
    renderAt("/");
    expect(screen.getByText("remote inventory/Widget at (widget)")).toBeInTheDocument();
    expect(screen.getByText("remote orders/Widget at (widget)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  });

  it.each([
    ["/inventory", "remote inventory/App at /inventory", "Inventory"],
    ["/inventory/JW-1002", "remote inventory/App at /inventory", "Inventory"],
    ["/orders", "remote orders/App at /orders", "Orders"],
  ])("mounts the owning remote for %s", (path, text, activeLink) => {
    renderAt(path);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: activeLink })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("shows a not-found page for unknown paths, including look-alike prefixes", () => {
    renderAt("/inventory-old");
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});
