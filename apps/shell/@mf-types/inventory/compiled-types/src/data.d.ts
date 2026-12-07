export type Category = "packaging" | "safety" | "shelving" | "tools" | "material-handling";
export interface Product {
    sku: string;
    name: string;
    category: Category;
    stock: number;
    price: number;
}
export declare const categoryLabels: Record<Category, string>;
export declare const products: Product[];
