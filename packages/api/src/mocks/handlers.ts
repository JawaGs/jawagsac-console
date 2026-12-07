import { delay } from "msw/utils/delay";
import { createOpenApiHttp } from "openapi-msw";
import type { paths } from "../generated/schema";
import { LOW_STOCK_THRESHOLD, orders, products } from "./fixtures";

// Every path, query parameter and response body here is checked against
// openapi.yaml: if the contract changes, these handlers stop compiling.
const http = createOpenApiHttp<paths>({ baseUrl: "*/api" });

/** Small, realistic latency so loading states are visible in the demo. */
const latency = () => delay(250);

export const handlers = [
  http.get("/products", async ({ query, response }) => {
    await latency();
    const category = query.get("category");
    const stockStatus = query.get("stockStatus");
    const search = query.get("search")?.trim().toLowerCase() ?? "";
    const items = products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!stockStatus || p.stockStatus === stockStatus) &&
        (!search || p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search)),
    );
    return response(200).json({ items, total: items.length, lowStockThreshold: LOW_STOCK_THRESHOLD });
  }),

  http.get("/orders", async ({ query, response }) => {
    await latency();
    const status = query.get("status");
    const items = orders
      .filter((o) => !status || o.status === status)
      .map(({ lines, ...summary }) => summary);
    return response(200).json({ items, total: items.length });
  }),

  http.get("/orders/{id}", async ({ params, response }) => {
    await latency();
    const order = orders.find((o) => o.id === params.id);
    if (!order) {
      return response(404).json({ title: "Order not found", status: 404, detail: `No order with id ${params.id}.` });
    }
    return response(200).json(order);
  }),
];
