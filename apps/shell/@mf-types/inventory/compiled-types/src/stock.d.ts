import type { Category, Product } from "./data";
/** Below this many units a product needs reordering. */
export declare const LOW_STOCK_THRESHOLD = 10;
export type StockStatus = "out-of-stock" | "low-stock" | "in-stock";
export declare function stockStatus(stock: number): StockStatus;
export interface ProductFilters {
    category: Category | "all";
    search: string;
}
/** Category match plus a case-insensitive search over name and SKU. */
export declare function filterProducts(products: readonly Product[], { category, search }: ProductFilters): Product[];
