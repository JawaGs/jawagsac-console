// Stub orders until phase 3 replaces them with the typed API client + MSW.
export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export interface OrderLine {
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customer: string;
  placedAt: string; // ISO date
  status: OrderStatus;
  lines: OrderLine[];
}

export const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const customers = [
  "Northwind Depot", "Harbor Supplies", "Cedar Logistics", "Summit Hardware", "Bluewater Freight",
  "Ironbridge Works", "Maple Street Market", "Granite Builders", "Riverside Storage", "Pinecrest Retail",
];

const catalog: Array<[string, string, number]> = [
  ["JW-1001", "Packing tape, 36 rolls", 54],
  ["JW-1009", "Safety gloves, pair", 6],
  ["JW-1017", "Steel shelving unit", 189],
  ["JW-1025", "Box cutter", 8],
  ["JW-1032", "Pallet jack", 399],
  ["JW-1033", "Hand truck", 129],
  ["JW-1010", "Hard hat", 22],
  ["JW-1028", "Label printer", 239],
];

const statuses: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "delivered", "shipped", "cancelled"];

export const orders: Order[] = Array.from({ length: 25 }, (_, index) => {
  const lineCount = 1 + (index % 3);
  return {
    id: `SO-${2041 + index}`,
    customer: customers[index % customers.length]!,
    placedAt: new Date(Date.UTC(2026, 10, 30 - index)).toISOString().slice(0, 10),
    status: statuses[index % statuses.length]!,
    lines: Array.from({ length: lineCount }, (_, line) => {
      const [sku, name, unitPrice] = catalog[(index + line * 3) % catalog.length]!;
      return { sku, name, unitPrice, quantity: 1 + ((index + line) % 5) };
    }),
  };
});
