import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { DataTable, type DataTableColumn } from "./DataTable";

interface Item {
  id: string;
  name: string;
  stock: number;
}

const items: Item[] = Array.from({ length: 23 }, (_, index) => ({
  id: `item-${index + 1}`,
  name: `Item ${String.fromCharCode(65 + (index % 26))}${index + 1}`,
  stock: (index * 7) % 50,
}));

const columns: DataTableColumn<Item>[] = [
  { key: "name", header: "Name", cell: (row) => row.name, sortValue: (row) => row.name },
  { key: "stock", header: "Stock", cell: (row) => row.stock, sortValue: (row) => row.stock, align: "end" },
  { key: "id", header: "ID", cell: (row) => row.id },
];

const renderTable = (props: Partial<Parameters<typeof DataTable<Item>>[0]> = {}) =>
  render(<DataTable caption="Products" columns={columns} rows={items} getRowId={(row) => row.id} {...props} />);

const bodyRows = () => within(screen.getAllByRole("rowgroup")[1]!).getAllByRole("row");
const firstCell = (row: HTMLElement) => within(row).getAllByRole("cell")[0]!.textContent;
const header = (name: string) => screen.getByRole("columnheader", { name: new RegExp(name) });

describe("DataTable", () => {
  it("is a captioned table with column headers", () => {
    renderTable();
    expect(screen.getByRole("table", { name: "Products" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
    expect(bodyRows()).toHaveLength(10);
  });

  it("sorts with the header buttons and exposes it with aria-sort", async () => {
    renderTable();
    expect(header("Stock")).not.toHaveAttribute("aria-sort");

    await userEvent.click(screen.getByRole("button", { name: /Stock/ }));
    expect(header("Stock")).toHaveAttribute("aria-sort", "ascending");
    const ascending = bodyRows().map((row) => Number(within(row).getAllByRole("cell")[1]!.textContent));
    expect(ascending).toEqual([...ascending].sort((a, b) => a - b));

    await userEvent.click(screen.getByRole("button", { name: /Stock/ }));
    expect(header("Stock")).toHaveAttribute("aria-sort", "descending");
    expect(Number(within(bodyRows()[0]!).getAllByRole("cell")[1]!.textContent)).toBe(Math.max(...items.map((i) => i.stock)));
  });

  it("sorts from the keyboard", async () => {
    renderTable();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: /Name/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(header("Name")).toHaveAttribute("aria-sort", "ascending");
    await userEvent.keyboard(" ");
    expect(header("Name")).toHaveAttribute("aria-sort", "descending");
  });

  it("does not render sort buttons for unsortable columns", () => {
    renderTable();
    expect(within(header("ID")).queryByRole("button")).not.toBeInTheDocument();
  });

  it("paginates and announces the visible range", async () => {
    renderTable();
    const pagination = screen.getByRole("navigation", { name: "Products pagination" });
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1–10 of 23");
    expect(within(pagination).getByRole("button", { name: "Previous" })).toBeDisabled();

    await userEvent.click(within(pagination).getByRole("button", { name: "Next" }));
    await userEvent.click(within(pagination).getByRole("button", { name: "Next" }));
    expect(screen.getByRole("status")).toHaveTextContent("Showing 21–23 of 23");
    expect(bodyRows()).toHaveLength(3);
    expect(within(pagination).getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("goes back to the first page when sorting changes", async () => {
    renderTable();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: /Name/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1–10 of 23");
  });

  it("clamps the page when the rows shrink", async () => {
    const { rerender } = renderTable();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    rerender(<DataTable caption="Products" columns={columns} rows={items.slice(0, 4)} getRowId={(row) => row.id} />);
    expect(bodyRows().map(firstCell)).toEqual(items.slice(0, 4).map((i) => i.name));
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("shows the empty message", () => {
    renderTable({ rows: [], emptyMessage: "No products match these filters." });
    expect(screen.getByRole("cell", { name: "No products match these filters." })).toHaveAttribute("colspan", "3");
    expect(screen.getByRole("status")).toHaveTextContent("0 results");
  });

  it("marks the body busy while loading and hides skeletons from assistive tech", () => {
    renderTable({ loading: true });
    expect(screen.getAllByRole("rowgroup")[1]).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});
