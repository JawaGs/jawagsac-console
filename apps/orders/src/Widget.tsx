import { Badge, Card, Skeleton } from "@jawagsac/design-system";
import { useQuery } from "./api";
import { fetchOrders } from "./orders";
import "./index.css";

/** Small summary the shell shows on its home page. */
export default function OrdersWidget() {
  const { data, error, loading } = useQuery("orders:widget", (signal) => fetchOrders("all", signal));
  const count = (status: string) => data?.items.filter((o) => o.status === status).length ?? 0;

  return (
    <Card eyebrow="From the Orders app" title="Orders at a glance" aria-busy={loading || undefined}>
      {error ? (
        <p className="text-sm text-muted">Order figures are unavailable right now.</p>
      ) : loading || !data ? (
        <div className="space-y-2" role="status" aria-label="Loading order figures">
          <Skeleton className="h-9 w-16" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-48" />
        </div>
      ) : (
        <>
          <p className="text-3xl font-semibold">{data.total}</p>
          <p className="mb-3 text-sm text-muted">orders in the last 25 days</p>
          <div className="flex flex-wrap gap-2">
            <Badge tone="warning">{count("pending")} pending</Badge>
            <Badge tone="info">{count("processing")} processing</Badge>
          </div>
        </>
      )}
    </Card>
  );
}
