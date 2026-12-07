import type { Category, Product } from "./data";

/** Below this many units a product needs reordering. */
export const LOW_STOCK_THRESHOLD = 10;

export type StockStatus = "out-of-stock" | "low-stock" | "in-stock";

export function stockStatus(stock: number): StockStatus {
  if (stock <= 0) return "out-of-stock";
  if (stock < LOW_STOCK_THRESHOLD) return "low-stock";
  return "in-stock";
}

export interface ProductFilters {
  category: Category | "all";
  search: string;
}

/** Category match plus a case-insensitive search over name and SKU. */
export function filterProducts(products: readonly Product[], { category, search }: ProductFilters): Product[] {
  const query = search.trim().toLowerCase();
  return products.filter(
    (product) =>
      (category === "all" || product.category === category) &&
      (query === "" || product.name.toLowerCase().includes(query) || product.sku.toLowerCase().includes(query)),
  );
}
