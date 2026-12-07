import type { Order, OrderStatus } from "./data";

export const orderTotal = (order: Order) =>
  order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);

export const filterOrders = (orders: readonly Order[], status: OrderStatus | "all") =>
  status === "all" ? [...orders] : orders.filter((order) => order.status === status);
