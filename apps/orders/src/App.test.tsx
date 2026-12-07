import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

const props = { basePath: "/orders", theme: "light" as const, user: { name: "Test user", role: "QA" } };

describe("Orders app", () => {
  it("loads the order list from the API", async () => {
    render(<App {...props} />);
    expect(await screen.findByText("Showing 1–10 of 25")).toBeInTheDocument();
  });

  it("filters by status through the API", async () => {
    const user = userEvent.setup();
    render(<App {...props} />);
    await screen.findByText("Showing 1–10 of 25");
    await user.click(screen.getByRole("combobox", { name: "Status" }));
    await user.click(screen.getByRole("option", { name: "Cancelled" }));
    const table = await screen.findByRole("table", { name: "Orders" });
    await screen.findByText(/^Showing 1–\d of \d$/);
    const statuses = within(table).getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[4]?.textContent);
    expect(statuses.every((s) => s === "Cancelled")).toBe(true);
  });

  it("loads the order details from GET /orders/{id} when a row is opened", async () => {
    const user = userEvent.setup();
    render(<App {...props} />);
    await screen.findByText("Showing 1–10 of 25");
    await user.click(screen.getByRole("button", { name: "View order SO-2041" }));
    // jsdom has no <dialog>.showModal(), so check the content rather than modality (covered in the design system).
    expect(await screen.findByRole("table", { name: "Items in order SO-2041", hidden: true })).toBeInTheDocument();
  });
});
