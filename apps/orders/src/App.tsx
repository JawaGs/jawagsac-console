import type { OrderStatus, OrderSummary } from "@jawagsac/api";
import {
  Badge,
  Button,
  Card,
  DataTable,
  Dialog,
  Select,
  Skeleton,
  type DataTableColumn,
  type SelectOption,
} from "@jawagsac/design-system";
import { useState } from "react";
import { useQuery } from "./api";
import { fetchOrder, fetchOrders, statusLabels, statusTone } from "./orders";
import type { RemoteAppProps } from "./props";
import "./index.css";

export type { RemoteAppProps };

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

const statusOptions: SelectOption<OrderStatus | "all">[] = [
  { value: "all", label: "All statuses" },
  ...(Object.entries(statusLabels) as [OrderStatus, string][]).map(([value, label]) => ({ value, label })),
];

export default function OrdersApp({ user }: RemoteAppProps) {
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const orders = useQuery(`orders:${status}`, (signal) => fetchOrders(status, signal));

  const columns: DataTableColumn<OrderSummary>[] = [
    { key: "id", header: "Order", sortValue: (o) => o.id, cell: (o) => <span className="font-mono whitespace-nowrap">{o.id}</span> },
    { key: "customer", header: "Customer", sortValue: (o) => o.customer, cell: (o) => o.customer },
    { key: "placedAt", header: "Placed", sortValue: (o) => o.placedAt, cell: (o) => date.format(new Date(o.placedAt)) },
    { key: "total", header: "Total", align: "end", sortValue: (o) => o.total, cell: (o) => currency.format(o.total) },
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
        <Button size="sm" variant="secondary" onClick={() => setSelectedId(o.id)} aria-label={`View order ${o.id}`}>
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
      {orders.error ? (
        <div role="alert" className="rounded-lg border border-danger p-4 text-sm">
          <p className="mb-3">{orders.error}</p>
          <Button size="sm" variant="secondary" onClick={orders.retry}>
            Try again
          </Button>
        </div>
      ) : (
        <DataTable
          caption="Orders"
          columns={columns}
          rows={orders.data?.items ?? []}
          loading={orders.loading}
          getRowId={(o) => o.id}
          initialSort={{ key: "placedAt", direction: "descending" }}
          emptyMessage="No orders with this status."
        />
      )}
      <OrderDialog orderId={selectedId} onClose={() => setSelectedId(null)} />
    </Card>
  );
}

function OrderDialog({ orderId, onClose }: { orderId: string | null; onClose: () => void }) {
  return (
    <Dialog
      open={orderId !== null}
      onClose={onClose}
      title={orderId ? `Order ${orderId}` : ""}
      actions={<Button onClick={onClose}>Done</Button>}
    >
      {orderId && <OrderDetails id={orderId} />}
    </Dialog>
  );
}

function OrderDetails({ id }: { id: string }) {
  const { data: order, error, loading } = useQuery(`order:${id}`, (signal) => fetchOrder(id, signal));

  if (error) return <p role="alert" className="text-sm">{error}</p>;
  if (loading || !order) {
    return (
      <div role="status" aria-label="Loading order details" className="space-y-2">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
      </div>
    );
  }

  return (
    <>
      <p className="mb-1 text-sm text-muted">
        {order.customer} · placed {date.format(new Date(order.placedAt))}
      </p>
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
            <td className="py-1.5 text-right">{currency.format(order.total)}</td>
          </tr>
        </tfoot>
      </table>
    </>
  );
}
