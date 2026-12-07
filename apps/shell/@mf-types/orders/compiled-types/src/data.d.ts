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
    placedAt: string;
    status: OrderStatus;
    lines: OrderLine[];
}
export declare const statusLabels: Record<OrderStatus, string>;
export declare const orders: Order[];
