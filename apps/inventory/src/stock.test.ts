import { describe, expect, it } from "vitest";
import { products, type Product } from "./data";
import { filterProducts, LOW_STOCK_THRESHOLD, stockStatus } from "./stock";

describe("stockStatus", () => {
  it.each([
    [0, "out-of-stock"],
    [-2, "out-of-stock"],
    [1, "low-stock"],
    [LOW_STOCK_THRESHOLD - 1, "low-stock"],
    [LOW_STOCK_THRESHOLD, "in-stock"],
    [250, "in-stock"],
  ])("stock %i is %s", (stock, expected) => {
    expect(stockStatus(stock)).toBe(expected);
  });
});

describe("filterProducts", () => {
  const sample: Product[] = [
    { sku: "JW-1001", name: "Pallet jack", category: "material-handling", stock: 4, price: 399 },
    { sku: "JW-1002", name: "Packing tape", category: "packaging", stock: 40, price: 54 },
    { sku: "JW-2001", name: "Hard hat", category: "safety", stock: 22, price: 22 },
  ];

  it("returns everything with no filters", () => {
    expect(filterProducts(sample, { category: "all", search: "" })).toHaveLength(3);
  });

  it("filters by category", () => {
    expect(filterProducts(sample, { category: "safety", search: "" }).map((p) => p.sku)).toEqual(["JW-2001"]);
  });

  it("searches name and SKU, ignoring case and surrounding spaces", () => {
    expect(filterProducts(sample, { category: "all", search: "  PACK " }).map((p) => p.sku)).toEqual(["JW-1002"]);
    expect(filterProducts(sample, { category: "all", search: "jw-1" }).map((p) => p.sku)).toEqual(["JW-1001", "JW-1002"]);
  });

  it("combines category and search", () => {
    expect(filterProducts(sample, { category: "packaging", search: "jack" })).toEqual([]);
  });
});

describe("stub catalog", () => {
  it("has about 40 products with unique SKUs and every stock status", () => {
    expect(products).toHaveLength(40);
    expect(new Set(products.map((p) => p.sku)).size).toBe(40);
    expect(new Set(products.map((p) => stockStatus(p.stock)))).toEqual(new Set(["out-of-stock", "low-stock", "in-stock"]));
  });
});
