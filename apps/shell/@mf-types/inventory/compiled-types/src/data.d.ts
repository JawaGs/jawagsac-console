export interface ProductStub {
    sku: string;
    name: string;
    stock: number;
}
export declare const products: ProductStub[];
export declare const LOW_STOCK_THRESHOLD = 10;
