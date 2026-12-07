import { Badge, Card } from "@jawagsac/design-system";
import { products } from "./data";
import { stockStatus } from "./stock";
import "./index.css";

/** Small summary the shell shows on its home page. */
export default function InventoryWidget() {
  const low = products.filter((p) => stockStatus(p.stock) === "low-stock").length;
  const out = products.filter((p) => stockStatus(p.stock) === "out-of-stock").length;
  return (
    <Card eyebrow="From the Inventory app" title="Stock at a glance">
      <p className="text-3xl font-semibold">{products.length}</p>
      <p className="mb-3 text-sm text-muted">products tracked</p>
      <div className="flex flex-wrap gap-2">
        <Badge tone="warning">{low} low on stock</Badge>
        <Badge tone="danger">{out} out of stock</Badge>
      </div>
    </Card>
  );
}
