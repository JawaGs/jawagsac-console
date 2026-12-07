import { loadRemote, registerRemotes } from "@module-federation/runtime";
import type * as InventoryApp from "inventory/App";
import type * as InventoryWidget from "inventory/Widget";
import type * as OrdersApp from "orders/App";
import type * as OrdersWidget from "orders/Widget";
import { useSyncExternalStore } from "react";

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

export const remoteNames: RemoteName[] = ["inventory", "orders"];

export const remoteLabels: Record<RemoteName, string> = {
  inventory: "Inventory",
  orders: "Orders",
};

/** A remote that takes longer than this to load is treated as down. */
export const REMOTE_LOAD_TIMEOUT_MS = 8000;

// ---------------------------------------------------------------------------
// Demo switch: ?simulate=orders-down (or inventory-down) points that remote at
// an address that can never resolve (.invalid is reserved for this), exactly
// what the shell sees when a remote's deployment is unreachable.
// ---------------------------------------------------------------------------

const DEAD_ENTRY = (name: RemoteName) => `https://${name}.unreachable.invalid/mf-manifest.json`;

export const simulatedDown: RemoteName | null = (() => {
  const value = new URLSearchParams(window.location.search).get("simulate");
  return remoteNames.find((name) => value === `${name}-down`) ?? null;
})();

const configuredEntries: Record<RemoteName, string> = {
  inventory: import.meta.env.VITE_INVENTORY_MANIFEST_URL,
  orders: import.meta.env.VITE_ORDERS_MANIFEST_URL,
};

/** Where each remote is actually loaded from in this page. */
export const remoteEntries: Record<RemoteName, string> = {
  ...configuredEntries,
  ...(simulatedDown ? { [simulatedDown]: DEAD_ENTRY(simulatedDown) } : {}),
};

/**
 * Registers every remote with the Module Federation runtime. Call once before
 * rendering. Nothing is downloaded yet: each remote's manifest is fetched the
 * first time one of its modules is needed.
 */
export function initRemotes() {
  registerRemotes(
    remoteNames.map((name) => ({ name, entry: remoteEntries[name], type: "module" })),
    { force: true },
  );
}

// ---------------------------------------------------------------------------
// Load tracking, shown on the Federation status page.
// ---------------------------------------------------------------------------

export type RemoteLoadStatus = "not-loaded" | "loading" | "loaded" | "failed";

export interface RemoteLoadInfo {
  status: RemoteLoadStatus;
  /** Time from the first request to the first module being ready. */
  loadMs?: number;
  error?: string;
}

const loadInfo = new Map<RemoteName, RemoteLoadInfo>(remoteNames.map((name) => [name, { status: "not-loaded" }]));
const listeners = new Set<() => void>();
let snapshot = new Map(loadInfo);

function setLoadInfo(name: RemoteName, info: RemoteLoadInfo) {
  loadInfo.set(name, info);
  snapshot = new Map(loadInfo);
  listeners.forEach((listener) => listener());
}

export function useRemoteLoadInfo(): ReadonlyMap<RemoteName, RemoteLoadInfo> {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => snapshot,
  );
}

export const remoteOf = (id: RemoteModuleId) => id.split("/")[0] as RemoteName;

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Loads an exposed module at runtime from the remote's manifest, with a timeout. */
export async function loadRemoteModule<K extends RemoteModuleId>(id: K): Promise<RemoteModules[K]> {
  const name = remoteOf(id);
  const started = performance.now();
  const first = loadInfo.get(name)?.status !== "loaded";
  if (first) setLoadInfo(name, { status: "loading" });
  try {
    const mod = await withTimeout(
      loadRemote<RemoteModules[K]>(id),
      REMOTE_LOAD_TIMEOUT_MS,
      `${remoteLabels[name]} did not respond within ${REMOTE_LOAD_TIMEOUT_MS / 1000} s`,
    );
    if (!mod?.default) throw new Error(`Remote module "${id}" has no default export`);
    if (first) setLoadInfo(name, { status: "loaded", loadMs: Math.round(performance.now() - started) });
    return mod;
  } catch (error) {
    setLoadInfo(name, { status: "failed", error: error instanceof Error ? error.message.split("\n")[0] : String(error) });
    throw error;
  }
}
