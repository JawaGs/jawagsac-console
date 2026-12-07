import { Button, Card } from "@jawagsac/design-system";
import { orders } from "./data";
import type { RemoteAppProps } from "./props";
import "./index.css";

export type { RemoteAppProps };

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function OrdersApp({ user }: RemoteAppProps) {
  return (
    <Card eyebrow="Orders team" title="Recent orders" actions={<Button size="sm" variant="secondary">Export</Button>}>
      <p className="mb-4 text-sm text-muted">Signed in as {user.name}.</p>
      <ul className="divide-y divide-border">
        {orders.map((order) => (
          <li key={order.id} className="flex items-center justify-between py-2 text-sm">
            <span>
              <span className="font-mono text-muted">{order.id}</span> {order.customer}
            </span>
            <span>
              {order.status} · {currency.format(order.total)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
