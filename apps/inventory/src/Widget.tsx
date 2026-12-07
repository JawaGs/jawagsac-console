import { Card } from "@jawagsac/design-system";
import { LOW_STOCK_THRESHOLD, products } from "./data";
import "./index.css";

/** Small summary the shell shows on its home page. */
export default function InventoryWidget() {
  const lowStock = products.filter((product) => product.stock < LOW_STOCK_THRESHOLD).length;
  return (
    <Card eyebrow="From the Inventory app" title="Stock at a glance">
      <p className="text-3xl font-semibold">{products.length}</p>
      <p className="text-sm text-muted">products tracked · {lowStock} low on stock</p>
    </Card>
  );
}
