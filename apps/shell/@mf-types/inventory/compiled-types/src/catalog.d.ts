import type { Category, StockStatus } from "@jawagsac/api";
import type { BadgeTone } from "@jawagsac/design-system";
export declare const categoryLabels: Record<Category, string>;
export declare const stockBadge: Record<StockStatus, {
    tone: BadgeTone;
    label: string;
}>;
export interface ProductFilters {
    category: Category | "all";
    search: string;
}
export declare function fetchProducts({ category, search }: ProductFilters, signal: AbortSignal): Promise<{
    items: {
        sku: string;
        name: string;
        category: "packaging" | "safety" | "shelving" | "tools" | "material-handling";
        stock: number;
        price: number;
        stockStatus: "in-stock" | "low-stock" | "out-of-stock";
    }[];
    total: number;
    lowStockThreshold: number;
}>;
