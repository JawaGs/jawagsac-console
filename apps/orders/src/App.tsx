import {
  Badge,
  Button,
  Card,
  DataTable,
  Dialog,
  Select,
  type BadgeTone,
  type DataTableColumn,
  type SelectOption,
} from "@jawagsac/design-system";
import { useState } from "react";
import { orders, statusLabels, type Order, type OrderStatus } from "./data";
import { filterOrders, orderTotal } from "./orders";
import type { RemoteAppProps } from "./props";
import "./index.css";

export type { RemoteAppProps };

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

const statusTone: Record<OrderStatus, BadgeTone> = {
  pending: "warning",
  processing: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "neutral",
};

const statusOptions: SelectOption<OrderStatus | "all">[] = [
  { value: "all", label: "All statuses" },
  ...(Object.entries(statusLabels) as [OrderStatus, string][]).map(([value, label]) => ({ value, label })),
];

export default function OrdersApp({ user }: RemoteAppProps) {
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [selected, setSelected] = useState<Order | null>(null);

  const columns: DataTableColumn<Order>[] = [
    { key: "id", header: "Order", sortValue: (o) => o.id, cell: (o) => <span className="font-mono whitespace-nowrap">{o.id}</span> },
    { key: "customer", header: "Customer", sortValue: (o) => o.customer, cell: (o) => o.customer },
    { key: "placedAt", header: "Placed", sortValue: (o) => o.placedAt, cell: (o) => date.format(new Date(o.placedAt)) },
    { key: "total", header: "Total", align: "end", sortValue: orderTotal, cell: (o) => currency.format(orderTotal(o)) },
    {
      key: "status",
      header: "Status",
      sortValue: (o) => statusLabels[o.status],
      cell: (o) => <Badge tone={statusTone[o.status]}>{statusLabels[o.status]}</Badge>,
    },
    {
      key: "actions",
      header: "Details",
      align: "end",
      cell: (o) => (
        <Button size="sm" variant="secondary" onClick={() => setSelected(o)} aria-label={`View order ${o.id}`}>
          View
        </Button>
      ),
    },
  ];

  return (
    <Card titleAs="h1" eyebrow="Orders team" title="Orders">
      <p className="mb-4 text-sm text-muted">Signed in as {user.name}.</p>
      <div className="mb-4 max-w-xs">
        <Select label="Status" options={statusOptions} value={status} onChange={setStatus} />
      </div>
      <DataTable
        caption="Orders"
        columns={columns}
        rows={filterOrders(orders, status)}
        getRowId={(o) => o.id}
        initialSort={{ key: "placedAt", direction: "descending" }}
        emptyMessage="No orders with this status."
      />
      <OrderDialog order={selected} onClose={() => setSelected(null)} />
    </Card>
  );
}

function OrderDialog({ order, onClose }: { order: Order | null; onClose: () => void }) {
  return (
    <Dialog
      open={order !== null}
      onClose={onClose}
      title={order ? `Order ${order.id}` : ""}
      description={order ? `${order.customer} · placed ${date.format(new Date(order.placedAt))}` : undefined}
      actions={<Button onClick={onClose}>Done</Button>}
    >
      {order && (
        <>
          <p className="mb-3 text-sm">
            Status: <Badge tone={statusTone[order.status]}>{statusLabels[order.status]}</Badge>
          </p>
          <table className="w-full text-sm">
            <caption className="sr-only">Items in order {order.id}</caption>
            <thead>
              <tr className="text-left text-muted">
                <th scope="col" className="py-1 font-medium">Item</th>
                <th scope="col" className="py-1 text-right font-medium">Qty</th>
                <th scope="col" className="py-1 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.lines.map((line) => (
                <tr key={line.sku} className="border-t border-border">
                  <td className="py-1.5">{line.name}</td>
                  <td className="py-1.5 text-right">{line.quantity}</td>
                  <td className="py-1.5 text-right">{currency.format(line.quantity * line.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border font-semibold">
                <th scope="row" colSpan={2} className="py-1.5 text-left">Total</th>
                <td className="py-1.5 text-right">{currency.format(orderTotal(order))}</td>
              </tr>
            </tfoot>
          </table>
        </>
      )}
    </Dialog>
  );
}
