import { Card } from "@jawagsac/design-system";
import { Component, Suspense, lazy, type ComponentProps, type ComponentType, type LazyExoticComponent, type ReactNode } from "react";
import { loadRemoteModule, remoteLabels, remoteOf, type RemoteModuleId, type RemoteModules } from "./remotes";

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

class RemoteErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    console.error("[shell] remote failed to load or render", error);
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const lazyRemote = (id: RemoteModuleId) =>
  lazy(async () => ({ default: (await loadRemoteModule(id)).default as ComponentType<object> }));

// One lazy component per exposed module, created once at module load. Props are
// checked at the call site (RemoteSlotProps); here every module is a plain component.
const lazyModules: Record<RemoteModuleId, LazyExoticComponent<ComponentType<object>>> = {
  "inventory/App": lazyRemote("inventory/App"),
  "inventory/Widget": lazyRemote("inventory/Widget"),
  "orders/App": lazyRemote("orders/App"),
  "orders/Widget": lazyRemote("orders/Widget"),
};

type PropsOf<K extends RemoteModuleId> = ComponentProps<RemoteModules[K]["default"]>;

interface RemoteSlotProps<K extends RemoteModuleId> {
  /** Exposed module to render, e.g. "orders/App". */
  id: K;
  props: PropsOf<K>;
}

/**
 * Renders one exposed module of a remote. A remote that fails to load or
 * throws while rendering is contained here; the rest of the shell keeps working.
 * (Phase 4 adds a load timeout and the status page instrumentation.)
 */
export function RemoteSlot<K extends RemoteModuleId>({ id, props }: RemoteSlotProps<K>) {
  const LazyComponent: ComponentType<object> = lazyModules[id as RemoteModuleId];
  const label = remoteLabels[remoteOf(id)];

  return (
    <RemoteErrorBoundary
      fallback={
        <Card title={`${label} is unavailable right now`} role="alert">
          <p className="text-sm text-muted">The rest of the console keeps working. Try again in a few minutes.</p>
        </Card>
      }
    >
      <Suspense
        fallback={
          <p className="text-sm text-muted" role="status">
            Loading {label}…
          </p>
        }
      >
        <LazyComponent {...(props as object)} />
      </Suspense>
    </RemoteErrorBoundary>
  );
}
