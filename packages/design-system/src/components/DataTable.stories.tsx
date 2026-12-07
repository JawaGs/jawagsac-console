import preview from "../../.storybook/preview";
import { Badge } from "./Badge";
import { DataTable, type DataTableColumn } from "./DataTable";

interface Product {
  sku: string;
  name: string;
  stock: number;
  price: number;
}

const names = ["Pallet jack", "Steel shelving unit", "Packing tape", "Safety gloves", "Box cutter", "Stretch film", "Hard hat", "Label printer"];
const products: Product[] = Array.from({ length: 24 }, (_, index) => ({
  sku: `JW-${1001 + index}`,
  name: `${names[index % names.length]} ${Math.floor(index / names.length) + 1}`,
  stock: (index * 13) % 60,
  price: 12 + ((index * 37) % 400),
}));

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const columns: DataTableColumn<Product>[] = [
  { key: "sku", header: "SKU", cell: (row) => <span className="font-mono text-muted">{row.sku}</span>, sortValue: (row) => row.sku },
  { key: "name", header: "Name", cell: (row) => row.name, sortValue: (row) => row.name },
  { key: "stock", header: "Stock", cell: (row) => row.stock, sortValue: (row) => row.stock, align: "end" },
  { key: "price", header: "Price", cell: (row) => currency.format(row.price), sortValue: (row) => row.price, align: "end" },
  {
    key: "status",
    header: "Status",
    cell: (row) =>
      row.stock === 0 ? (
        <Badge tone="danger">Out of stock</Badge>
      ) : row.stock < 10 ? (
        <Badge tone="warning">Low stock</Badge>
      ) : (
        <Badge tone="success">In stock</Badge>
      ),
  },
];

const meta = preview.meta({
  title: "Components/DataTable",
  component: DataTable<Product>,
  parameters: {
    docs: {
      description: {
        component:
          "Sortable, paginated table. Columns with `sortValue` get a sort button in the header and expose the current order with `aria-sort`. It sorts and paginates the rows it receives, so filter first and pass the result. `loading` shows skeleton rows with `aria-busy`; an empty list shows `emptyMessage`.",
      },
    },
  },
  args: {
    caption: "Products",
    columns,
    rows: products,
    getRowId: (row: Product) => row.sku,
    pageSize: 10,
    loading: false,
    showCaption: true,
  },
  argTypes: { rows: { control: false }, columns: { control: false }, getRowId: { control: false } },
});

export const Default = meta.story({});
export const SortedByStock = meta.story({ args: { initialSort: { key: "stock", direction: "ascending" } } });
export const SinglePage = meta.story({ args: { rows: products.slice(0, 6) } });
export const Empty = meta.story({ args: { rows: [], emptyMessage: "No products match these filters." } });
export const Loading = meta.story({ args: { loading: true } });
