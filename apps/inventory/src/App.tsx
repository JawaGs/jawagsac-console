import { Button, Card } from "@jawagsac/design-system";
import { LOW_STOCK_THRESHOLD, products } from "./data";
import type { RemoteAppProps } from "./props";
import "./index.css";

export type { RemoteAppProps };

export default function InventoryApp({ user }: RemoteAppProps) {
  return (
    <Card eyebrow="Inventory team" title="Products and stock" actions={<Button size="sm">Add product</Button>}>
      <p className="mb-4 text-sm text-muted">Signed in as {user.name}.</p>
      <ul className="divide-y divide-border">
        {products.map((product) => (
          <li key={product.sku} className="flex items-center justify-between py-2 text-sm">
            <span>
              <span className="font-mono text-muted">{product.sku}</span> {product.name}
            </span>
            <span className={product.stock < LOW_STOCK_THRESHOLD ? "font-semibold text-danger" : ""}>
              {product.stock} in stock
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
