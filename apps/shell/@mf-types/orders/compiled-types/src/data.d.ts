export type OrderStatus = "pending" | "shipped" | "delivered";
export interface OrderStub {
    id: string;
    customer: string;
    status: OrderStatus;
    total: number;
}
export declare const orders: OrderStub[];
