import { Card } from "@jawagsac/design-system";
import type { RouteObject } from "react-router";
import { Layout, useRemoteProps } from "./Layout";
import { RemoteSlot } from "./RemoteSlot";
import { remoteLabels, remoteManifestUrls, type RemoteName } from "./remotes";

// The shell owns routing. Remotes get their base path as a prop and never
// import the router, so React Router is not in the shared scope.
export const routes: RouteObject[] = [
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      // Splat routes: each remote owns everything under its base path.
      { path: "inventory/*", Component: InventoryPage },
      { path: "orders/*", Component: OrdersPage },
      { path: "status", Component: StatusPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
];

function HomePage() {
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-semibold">Jawagsac Supply back office</h1>
        <p className="mt-2 max-w-2xl text-muted">
          This console is built by several teams. The Inventory and Orders sections below are separate apps, deployed
          on their own, and loaded into this page while you browse. If one of them is down, the rest keeps working.
        </p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        <RemoteSlot id="inventory/Widget" props={{}} />
        <RemoteSlot id="orders/Widget" props={{}} />
      </div>
    </div>
  );
}

function InventoryPage() {
  return <RemoteSlot id="inventory/App" props={useRemoteProps("/inventory")} />;
}

function OrdersPage() {
  return <RemoteSlot id="orders/App" props={useRemoteProps("/orders")} />;
}

function StatusPage() {
  const names = Object.keys(remoteManifestUrls) as RemoteName[];
  return (
    <Card titleAs="h1" title="Federation status" eyebrow="Where each part of this page comes from">
      <ul className="space-y-2 text-sm">
        {names.map((name) => (
          <li key={name}>
            <span className="font-medium">{remoteLabels[name]}</span>{" "}
            <span className="text-muted">is loaded from</span>{" "}
            <code className="break-all font-mono">{remoteManifestUrls[name]}</code>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function NotFoundPage() {
  return (
    <Card titleAs="h1" title="Page not found">
      <p className="text-sm text-muted">This page doesn't exist in the console.</p>
    </Card>
  );
}
