import { Card } from "@jawagsac/design-system";
import { orders } from "./data";
import "./index.css";

/** Small summary the shell shows on its home page. */
export default function OrdersWidget() {
  const pending = orders.filter((order) => order.status === "pending").length;
  return (
    <Card eyebrow="From the Orders app" title="Orders today">
      <p className="text-3xl font-semibold">{orders.length}</p>
      <p className="text-sm text-muted">orders · {pending} waiting to ship</p>
    </Card>
  );
}
