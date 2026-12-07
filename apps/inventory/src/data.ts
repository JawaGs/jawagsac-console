// Phase 1 stub. Replaced by the typed API client + MSW in phase 3.
export interface ProductStub {
  sku: string;
  name: string;
  stock: number;
}

export const products: ProductStub[] = [
  { sku: "JW-1001", name: "Steel shelving unit", stock: 42 },
  { sku: "JW-1002", name: "Pallet jack", stock: 3 },
  { sku: "JW-1003", name: "Packing tape (36 rolls)", stock: 180 },
  { sku: "JW-1004", name: "Safety gloves (pair)", stock: 7 },
];

export const LOW_STOCK_THRESHOLD = 10;
