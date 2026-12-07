import { Badge, Card, DataTable, Select, TextField, type BadgeTone, type DataTableColumn, type SelectOption } from "@jawagsac/design-system";
import { useState } from "react";
import { categoryLabels, products, type Category, type Product } from "./data";
import type { RemoteAppProps } from "./props";
import { filterProducts, stockStatus, type StockStatus } from "./stock";
import "./index.css";

export type { RemoteAppProps };

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const statusBadge: Record<StockStatus, { tone: BadgeTone; label: string }> = {
  "out-of-stock": { tone: "danger", label: "Out of stock" },
  "low-stock": { tone: "warning", label: "Low stock" },
  "in-stock": { tone: "success", label: "In stock" },
};

const categoryOptions: SelectOption<Category | "all">[] = [
  { value: "all", label: "All categories" },
  ...(Object.entries(categoryLabels) as [Category, string][]).map(([value, label]) => ({ value, label })),
];

const columns: DataTableColumn<Product>[] = [
  { key: "name", header: "Product", sortValue: (p) => p.name, cell: (p) => (
    <span className="flex flex-col">
      <span className="font-medium">{p.name}</span>
      <span className="font-mono text-xs text-muted">{p.sku}</span>
    </span>
  ) },
  { key: "category", header: "Category", sortValue: (p) => categoryLabels[p.category], cell: (p) => categoryLabels[p.category] },
  { key: "stock", header: "Stock", align: "end", sortValue: (p) => p.stock, cell: (p) => p.stock },
  { key: "price", header: "Price", align: "end", sortValue: (p) => p.price, cell: (p) => currency.format(p.price) },
  {
    key: "status",
    header: "Status",
    sortValue: (p) => ["out-of-stock", "low-stock", "in-stock"].indexOf(stockStatus(p.stock)),
    cell: (p) => {
      const badge = statusBadge[stockStatus(p.stock)];
      return <Badge tone={badge.tone}>{badge.label}</Badge>;
    },
  },
];

export default function InventoryApp({ user }: RemoteAppProps) {
  const [category, setCategory] = useState<Category | "all">("all");
  const [search, setSearch] = useState("");
  const rows = filterProducts(products, { category, search });

  return (
    <Card titleAs="h1" eyebrow="Inventory team" title="Products and stock">
      <p className="mb-4 text-sm text-muted">
        Signed in as {user.name}. Products below 10 units are flagged as low stock.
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
      <DataTable
        caption="Products"
        columns={columns}
        rows={rows}
        getRowId={(p) => p.sku}
        initialSort={{ key: "name", direction: "ascending" }}
        emptyMessage="No products match these filters."
      />
    </Card>
  );
}
