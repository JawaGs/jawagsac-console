import type { Category, QueryParams, StockStatus } from "@jawagsac/api";
import type { BadgeTone } from "@jawagsac/design-system";
import { api } from "./api";

export const categoryLabels: Record<Category, string> = {
  packaging: "Packaging",
  safety: "Safety",
  shelving: "Shelving",
  tools: "Tools",
  "material-handling": "Material handling",
};

export const stockBadge: Record<StockStatus, { tone: BadgeTone; label: string }> = {
  "out-of-stock": { tone: "danger", label: "Out of stock" },
  "low-stock": { tone: "warning", label: "Low stock" },
  "in-stock": { tone: "success", label: "In stock" },
};

export interface ProductFilters {
  category: Category | "all";
  search: string;
}

export async function fetchProducts({ category, search }: ProductFilters, signal: AbortSignal) {
  const query: QueryParams<"/products"> = {
    category: category === "all" ? undefined : category,
    search: search.trim() || undefined,
  };
  const { data, error } = await api.GET("/products", { params: { query }, signal });
  if (!data) throw new Error(error ? "The product list could not be loaded." : "Empty response");
  return data;
}
