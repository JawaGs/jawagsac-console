import { loadRemote } from "@module-federation/runtime";
import type * as InventoryApp from "inventory/App";
import type * as InventoryWidget from "inventory/Widget";
import type * as OrdersApp from "orders/App";
import type * as OrdersWidget from "orders/Widget";

/**
 * Every exposed module the shell renders, typed from the remotes' own
 * declarations (@mf-types, pulled with `pnpm types:pull`). If a remote changes
 * its props, the shell stops typechecking until it is updated.
 */
export interface RemoteModules {
  "inventory/App": typeof InventoryApp;
  "inventory/Widget": typeof InventoryWidget;
  "orders/App": typeof OrdersApp;
  "orders/Widget": typeof OrdersWidget;
}

export type RemoteModuleId = keyof RemoteModules;
export type RemoteName = RemoteModuleId extends `${infer Name}/${string}` ? Name : never;
export type RemoteAppProps = InventoryApp.RemoteAppProps;

export const remoteLabels: Record<RemoteName, string> = {
  inventory: "Inventory",
  orders: "Orders",
};

export const remoteManifestUrls: Record<RemoteName, string> = {
  inventory: import.meta.env.VITE_INVENTORY_MANIFEST_URL,
  orders: import.meta.env.VITE_ORDERS_MANIFEST_URL,
};

export const remoteOf = (id: RemoteModuleId) => id.split("/")[0] as RemoteName;

/** Loads an exposed module at runtime from the remote's manifest. */
export async function loadRemoteModule<K extends RemoteModuleId>(id: K): Promise<RemoteModules[K]> {
  const mod = await loadRemote<RemoteModules[K]>(id);
  if (!mod?.default) throw new Error(`Remote module "${id}" has no default export`);
  return mod;
}
