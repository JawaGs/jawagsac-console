import { Button, Card } from "@jawagsac/design-system";
import {
  Component,
  Suspense,
  lazy,
  useState,
  type ComponentProps,
  type ComponentType,
  type LazyExoticComponent,
  type ReactNode,
} from "react";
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

// One lazy component per exposed module, created outside render. "Try again"
// swaps in a fresh one, because a lazy component remembers its failure.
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
 * Renders one exposed module of a remote. A remote that is down, too slow
 * (timeout) or throws while rendering is contained here: the shell shows a
 * fallback and the rest of the page keeps working.
 */
export function RemoteSlot<K extends RemoteModuleId>({ id, props }: RemoteSlotProps<K>) {
  const [attempt, setAttempt] = useState(0);
  const LazyComponent: ComponentType<object> = lazyModules[id as RemoteModuleId];
  const label = remoteLabels[remoteOf(id)];

  const retry = () => {
    lazyModules[id as RemoteModuleId] = lazyRemote(id);
    setAttempt((n) => n + 1);
  };

  return (
    <RemoteErrorBoundary
      key={attempt}
      fallback={
        <Card title={`${label} is unavailable right now`} role="alert">
          <p className="mb-3 text-sm text-muted">
            This part of the console is deployed separately and could not be reached. Everything else keeps working.
          </p>
          <Button size="sm" variant="secondary" onClick={retry}>
            Try again
          </Button>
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
