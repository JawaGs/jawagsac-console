// Phase 1 stub. Replaced by the typed API client + MSW in phase 3.
export type OrderStatus = "pending" | "shipped" | "delivered";

export interface OrderStub {
  id: string;
  customer: string;
  status: OrderStatus;
  total: number;
}

export const orders: OrderStub[] = [
  { id: "SO-2041", customer: "Northwind Depot", status: "pending", total: 1280 },
  { id: "SO-2042", customer: "Harbor Supplies", status: "shipped", total: 342.5 },
  { id: "SO-2043", customer: "Cedar Logistics", status: "delivered", total: 89.9 },
];
