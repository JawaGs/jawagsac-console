import type { Category, Order, OrderLine, OrderStatus, Product, StockStatus } from "../generated/schema";

// Fictional catalog and orders served by the mock API. Deterministic, so
// screenshots and tests are stable.

export const LOW_STOCK_THRESHOLD = 10;

export function stockStatus(stock: number): StockStatus {
  if (stock <= 0) return "out-of-stock";
  if (stock < LOW_STOCK_THRESHOLD) return "low-stock";
  return "in-stock";
}

const catalog: Array<[string, Category, number]> = [
  ["Packing tape, 36 rolls", "packaging", 54],
  ["Stretch film, 4 rolls", "packaging", 89],
  ["Corrugated box, small (25)", "packaging", 32],
  ["Corrugated box, large (25)", "packaging", 46],
  ["Bubble wrap roll", "packaging", 39],
  ["Void fill paper", "packaging", 28],
  ["Shipping labels (1000)", "packaging", 19],
  ["Tape dispenser", "packaging", 24],
  ["Safety gloves, pair", "safety", 6],
  ["Hard hat", "safety", 22],
  ["High-visibility vest", "safety", 12],
  ["Safety glasses", "safety", 9],
  ["Ear protection", "safety", 18],
  ["First aid kit", "safety", 45],
  ["Steel-toe boots", "safety", 79],
  ["Fire extinguisher", "safety", 64],
  ["Steel shelving unit", "shelving", 189],
  ["Pallet rack beam", "shelving", 74],
  ["Pallet rack upright", "shelving", 129],
  ["Wire mesh deck", "shelving", 38],
  ["Bin shelving, 18 bins", "shelving", 149],
  ["Wall-mounted shelf", "shelving", 42],
  ["Mobile shelving cart", "shelving", 210],
  ["Label holder strips (50)", "shelving", 16],
  ["Box cutter", "tools", 8],
  ["Cordless drill", "tools", 119],
  ["Tape measure", "tools", 14],
  ["Label printer", "tools", 239],
  ["Barcode scanner", "tools", 159],
  ["Utility knife blades (100)", "tools", 11],
  ["Socket set", "tools", 68],
  ["Pallet jack", "material-handling", 399],
  ["Hand truck", "material-handling", 129],
  ["Platform cart", "material-handling", 179],
  ["Drum dolly", "material-handling", 59],
  ["Stair-climbing hand truck", "material-handling", 289],
  ["Order picking cart", "material-handling", 249],
  ["Lift table", "material-handling", 899],
  ["Pallet stacker", "material-handling", 1890],
  ["Furniture dolly", "material-handling", 34],
];

// 3 out of stock, 7 low, the rest healthy.
const stockFor = (index: number) =>
  index % 13 === 5 ? 0 : index % 6 === 2 ? 3 + (index % 7) : 12 + ((index * 17) % 140);

export const products: Product[] = catalog.map(([name, category, price], index) => {
  const stock = stockFor(index);
  return { sku: `JW-${1001 + index}`, name, category, stock, price, stockStatus: stockStatus(stock) };
});

const customers = [
  "Northfield Depot", "Harbor Supplies", "Cedar Logistics", "Summit Hardware", "Bluewater Freight",
  "Ironbridge Works", "Maple Street Market", "Granite Builders", "Riverside Storage", "Pinecrest Retail",
];

const statuses: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "delivered", "shipped", "cancelled"];

const round2 = (value: number) => Math.round(value * 100) / 100;

export const orders: Order[] = Array.from({ length: 25 }, (_, index) => {
  const lines: OrderLine[] = Array.from({ length: 1 + (index % 3) }, (_, line) => {
    const product = products[(index * 5 + line * 11) % products.length]!;
    return { sku: product.sku, name: product.name, unitPrice: product.price, quantity: 1 + ((index + line) % 5) };
  });
  return {
    id: `SO-${2041 + index}`,
    customer: customers[index % customers.length]!,
    placedAt: new Date(Date.UTC(2026, 10, 30 - index)).toISOString().slice(0, 10),
    status: statuses[index % statuses.length]!,
    total: round2(lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0)),
    itemCount: lines.reduce((sum, l) => sum + l.quantity, 0),
    lines,
  };
});
