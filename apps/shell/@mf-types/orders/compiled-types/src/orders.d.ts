import type { Order, OrderStatus } from "./data";
export declare const orderTotal: (order: Order) => number;
export declare const filterOrders: (orders: readonly Order[], status: OrderStatus | "all") => Order[];
