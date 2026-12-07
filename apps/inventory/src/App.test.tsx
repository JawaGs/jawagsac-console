import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

const props = { basePath: "/inventory", theme: "light" as const, user: { name: "Test user", role: "QA" } };
const table = () => screen.getByRole("table", { name: "Products" });

describe("Inventory app", () => {
  it("loads products from the API and shows the low-stock rule", async () => {
    render(<App {...props} />);
    expect(within(table()).getAllByRole("rowgroup")[1]).toHaveAttribute("aria-busy", "true");
    expect(await screen.findByText("Showing 1–10 of 40")).toBeInTheDocument();
    expect(screen.getByText(/Products below 10 units are flagged as low stock/)).toBeInTheDocument();
  });

  it("filters by category through the API", async () => {
    const user = userEvent.setup();
    render(<App {...props} />);
    await screen.findByText("Showing 1–10 of 40");
    await user.click(screen.getByRole("combobox", { name: "Category" }));
    await user.click(screen.getByRole("option", { name: "Safety" }));
    expect(await screen.findByText("Showing 1–8 of 8")).toBeInTheDocument();
  });

  it("searches by name or SKU and shows stock badges", async () => {
    const user = userEvent.setup();
    render(<App {...props} />);
    await screen.findByText("Showing 1–10 of 40");
    await user.type(screen.getByRole("searchbox", { name: "Search products" }), "gloves");
    const row = await screen.findByRole("row", { name: /Safety gloves/ });
    expect(within(row).getByText("Low stock")).toBeInTheDocument();
  });
});
