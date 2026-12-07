import type { OrderStatus } from "@jawagsac/api";
import type { BadgeTone } from "@jawagsac/design-system";
export declare const statusLabels: Record<OrderStatus, string>;
export declare const statusTone: Record<OrderStatus, BadgeTone>;
export declare function fetchOrders(status: OrderStatus | "all", signal: AbortSignal): Promise<{
    items: {
        id: string;
        customer: string;
        placedAt: string;
        status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
        total: number;
        itemCount: number;
    }[];
    total: number;
}>;
export declare function fetchOrder(id: string, signal: AbortSignal): Promise<{
    id: string;
    customer: string;
    placedAt: string;
    status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
    total: number;
    itemCount: number;
    lines: {
        sku: string;
        name: string;
        quantity: number;
        unitPrice: number;
    }[];
}>;
