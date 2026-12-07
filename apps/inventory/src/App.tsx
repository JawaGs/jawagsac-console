import type { Category, Product } from "@jawagsac/api";
import {
  Badge,
  Button,
  Card,
  DataTable,
  Select,
  TextField,
  type DataTableColumn,
  type SelectOption,
} from "@jawagsac/design-system";
import { useState } from "react";
import { useQuery } from "./api";
import { categoryLabels, fetchProducts, stockBadge } from "./catalog";
import type { RemoteAppProps } from "./props";
import { useDebouncedValue } from "./useDebouncedValue";
import "./index.css";

export type { RemoteAppProps };

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const categoryOptions: SelectOption<Category | "all">[] = [
  { value: "all", label: "All categories" },
  ...(Object.entries(categoryLabels) as [Category, string][]).map(([value, label]) => ({ value, label })),
];

const statusOrder = ["out-of-stock", "low-stock", "in-stock"];

const columns: DataTableColumn<Product>[] = [
  {
    key: "name",
    header: "Product",
    sortValue: (p) => p.name,
    cell: (p) => (
      <span className="flex flex-col">
        <span className="font-medium">{p.name}</span>
        <span className="font-mono text-xs text-muted">{p.sku}</span>
      </span>
    ),
  },
  { key: "category", header: "Category", sortValue: (p) => categoryLabels[p.category], cell: (p) => categoryLabels[p.category] },
  { key: "stock", header: "Stock", align: "end", sortValue: (p) => p.stock, cell: (p) => p.stock },
  { key: "price", header: "Price", align: "end", sortValue: (p) => p.price, cell: (p) => currency.format(p.price) },
  {
    key: "status",
    header: "Status",
    sortValue: (p) => statusOrder.indexOf(p.stockStatus),
    cell: (p) => <Badge tone={stockBadge[p.stockStatus].tone}>{stockBadge[p.stockStatus].label}</Badge>,
  },
];

export default function InventoryApp({ user }: RemoteAppProps) {
  const [category, setCategory] = useState<Category | "all">("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const products = useQuery(`products:${category}:${debouncedSearch}`, (signal) =>
    fetchProducts({ category, search: debouncedSearch }, signal),
  );
  const threshold = products.data?.lowStockThreshold;

  return (
    <Card titleAs="h1" eyebrow="Inventory team" title="Products and stock">
      <p className="mb-4 text-sm text-muted">
        Signed in as {user.name}.{threshold !== undefined && ` Products below ${threshold} units are flagged as low stock.`}
      </p>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_16rem]">
        <TextField
          label="Search products"
          type="search"
          placeholder="Name or SKU"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select label="Category" options={categoryOptions} value={category} onChange={setCategory} />
      </div>
      {products.error ? (
        <div role="alert" className="rounded-lg border border-danger p-4 text-sm">
          <p className="mb-3">{products.error}</p>
          <Button size="sm" variant="secondary" onClick={products.retry}>
            Try again
          </Button>
        </div>
      ) : (
        <DataTable
          caption="Products"
          columns={columns}
          rows={products.data?.items ?? []}
          loading={products.loading}
          getRowId={(p) => p.sku}
          initialSort={{ key: "name", direction: "ascending" }}
          emptyMessage="No products match these filters."
        />
      )}
    </Card>
  );
}
