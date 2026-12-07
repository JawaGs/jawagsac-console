import { Badge, Card } from "@jawagsac/design-system";
import { orders } from "./data";
import "./index.css";

/** Small summary the shell shows on its home page. */
export default function OrdersWidget() {
  const pending = orders.filter((o) => o.status === "pending").length;
  const processing = orders.filter((o) => o.status === "processing").length;
  return (
    <Card eyebrow="From the Orders app" title="Orders at a glance">
      <p className="text-3xl font-semibold">{orders.length}</p>
      <p className="mb-3 text-sm text-muted">orders in the last 25 days</p>
      <div className="flex flex-wrap gap-2">
        <Badge tone="warning">{pending} pending</Badge>
        <Badge tone="info">{processing} processing</Badge>
      </div>
    </Card>
  );
}
