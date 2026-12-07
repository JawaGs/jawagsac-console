import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createApiClient } from "./client";
import { LOW_STOCK_THRESHOLD, orders, products } from "./mocks/fixtures";
import { handlers } from "./mocks/handlers";

// The typed client against the typed handlers: both sides of the contract.
const server = setupServer(...handlers);
const api = createApiClient("http://console.test/api");

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("GET /products", () => {
  it("returns the whole catalog with the low-stock threshold", async () => {
    const { data, error } = await api.GET("/products");
    expect(error).toBeUndefined();
    expect(data?.total).toBe(40);
    expect(data?.lowStockThreshold).toBe(LOW_STOCK_THRESHOLD);
  });

  it("filters by category, stock status and search", async () => {
    const { data } = await api.GET("/products", { params: { query: { category: "safety", search: "GLO" } } });
    expect(data?.items.map((p) => p.name)).toEqual(["Safety gloves, pair"]);

    const low = await api.GET("/products", { params: { query: { stockStatus: "low-stock" } } });
    expect(low.data?.items.every((p) => p.stock > 0 && p.stock < LOW_STOCK_THRESHOLD)).toBe(true);
  });
});

describe("GET /orders", () => {
  it("lists summaries without line items", async () => {
    const { data } = await api.GET("/orders");
    expect(data?.total).toBe(25);
    expect(data?.items[0]).not.toHaveProperty("lines");
  });

  it("filters by status", async () => {
    const { data } = await api.GET("/orders", { params: { query: { status: "cancelled" } } });
    expect(data?.items.length).toBeGreaterThan(0);
    expect(data?.items.every((o) => o.status === "cancelled")).toBe(true);
  });
});

describe("GET /orders/{id}", () => {
  it("returns the order with its lines", async () => {
    const { data } = await api.GET("/orders/{id}", { params: { path: { id: "SO-2041" } } });
    expect(data?.lines.length).toBeGreaterThan(0);
    expect(data?.total).toBe(orders[0]!.total);
  });

  it("returns a typed 404 problem for unknown ids", async () => {
    const { data, error, response } = await api.GET("/orders/{id}", { params: { path: { id: "SO-0000" } } });
    expect(response.status).toBe(404);
    expect(data).toBeUndefined();
    expect(error?.title).toBe("Order not found");
  });
});

describe("fixtures", () => {
  it("have 40 unique products covering every stock status, and 25 orders", () => {
    expect(new Set(products.map((p) => p.sku)).size).toBe(40);
    expect(new Set(products.map((p) => p.stockStatus))).toEqual(new Set(["in-stock", "low-stock", "out-of-stock"]));
    expect(orders).toHaveLength(25);
  });
});
