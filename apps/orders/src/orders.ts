import type { OrderStatus, QueryParams } from "@jawagsac/api";
import type { BadgeTone } from "@jawagsac/design-system";
import { api } from "./api";

export const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const statusTone: Record<OrderStatus, BadgeTone> = {
  pending: "warning",
  processing: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "neutral",
};

export async function fetchOrders(status: OrderStatus | "all", signal: AbortSignal) {
  const query: QueryParams<"/orders"> = { status: status === "all" ? undefined : status };
  const { data } = await api.GET("/orders", { params: { query }, signal });
  if (!data) throw new Error("The order list could not be loaded.");
  return data;
}

export async function fetchOrder(id: string, signal: AbortSignal) {
  const { data, error } = await api.GET("/orders/{id}", { params: { path: { id } }, signal });
  if (!data) throw new Error(error?.detail ?? "This order could not be loaded.");
  return data;
}
