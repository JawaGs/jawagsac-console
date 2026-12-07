import { describe, expect, it } from "vitest";
import { orders, type Order } from "./data";
import { filterOrders, orderTotal } from "./orders";

const order: Order = {
  id: "SO-1",
  customer: "Test",
  placedAt: "2026-11-30",
  status: "pending",
  lines: [
    { sku: "A", name: "A", quantity: 2, unitPrice: 10.5 },
    { sku: "B", name: "B", quantity: 1, unitPrice: 4 },
  ],
};

describe("orderTotal", () => {
  it("sums quantity × unit price", () => {
    expect(orderTotal(order)).toBe(25);
  });
});

describe("filterOrders", () => {
  it("keeps every order for 'all'", () => {
    expect(filterOrders(orders, "all")).toHaveLength(orders.length);
  });

  it("keeps only the chosen status", () => {
    const shipped = filterOrders(orders, "shipped");
    expect(shipped.length).toBeGreaterThan(0);
    expect(shipped.every((o) => o.status === "shipped")).toBe(true);
  });
});

describe("stub orders", () => {
  it("has 25 orders with unique ids and at least one line each", () => {
    expect(orders).toHaveLength(25);
    expect(new Set(orders.map((o) => o.id)).size).toBe(25);
    expect(orders.every((o) => o.lines.length > 0)).toBe(true);
  });
});
