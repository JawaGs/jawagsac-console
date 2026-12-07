import { Badge, Card, Skeleton } from "@jawagsac/design-system";
import { useQuery } from "./api";
import { fetchProducts } from "./catalog";
import "./index.css";

/** Small summary the shell shows on its home page. */
export default function InventoryWidget() {
  const { data, error, loading } = useQuery("products:widget", (signal) =>
    fetchProducts({ category: "all", search: "" }, signal),
  );
  const count = (status: string) => data?.items.filter((p) => p.stockStatus === status).length ?? 0;

  return (
    <Card eyebrow="From the Inventory app" title="Stock at a glance" aria-busy={loading || undefined}>
      {error ? (
        <p className="text-sm text-muted">Stock figures are unavailable right now.</p>
      ) : loading || !data ? (
        <div className="space-y-2" role="status" aria-label="Loading stock figures">
          <Skeleton className="h-9 w-16" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-48" />
        </div>
      ) : (
        <>
          <p className="text-3xl font-semibold">{data.total}</p>
          <p className="mb-3 text-sm text-muted">products tracked</p>
          <div className="flex flex-wrap gap-2">
            <Badge tone="warning">{count("low-stock")} low on stock</Badge>
            <Badge tone="danger">{count("out-of-stock")} out of stock</Badge>
          </div>
        </>
      )}
    </Card>
  );
}
