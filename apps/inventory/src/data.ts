// Stub catalog until phase 3 replaces it with the typed API client + MSW.
export type Category = "packaging" | "safety" | "shelving" | "tools" | "material-handling";

export interface Product {
  sku: string;
  name: string;
  category: Category;
  stock: number;
  price: number;
}

export const categoryLabels: Record<Category, string> = {
  packaging: "Packaging",
  safety: "Safety",
  shelving: "Shelving",
  tools: "Tools",
  "material-handling": "Material handling",
};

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

// Deterministic stock levels: 3 out of stock, 7 low, the rest healthy.
const stockFor = (index: number) =>
  index % 13 === 5 ? 0 : index % 6 === 2 ? 3 + (index % 7) : 12 + ((index * 17) % 140);

export const products: Product[] = catalog.map(([name, category, price], index) => ({
  sku: `JW-${String(1001 + index)}`,
  name,
  category,
  stock: stockFor(index),
  price,
}));
