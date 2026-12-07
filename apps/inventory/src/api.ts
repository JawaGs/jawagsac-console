import { createApiClient } from "@jawagsac/api";
import { useEffect, useEffectEvent, useState } from "react";

// The API is served on the origin of the page showing this app: the shell's
// origin when loaded as a remote, this app's own origin when standalone.
export const api = createApiClient(`${window.location.origin}/api`);

export interface QueryState<T> {
  data: T | undefined;
  error: string | undefined;
  loading: boolean;
  retry: () => void;
}

interface Settled<T> {
  /** Which request this result belongs to. */
  id: string;
  data?: T;
  error?: string;
}

/**
 * Runs `load` whenever `key` changes and keeps the latest result. Requests
 * for an outdated key are aborted, so a slow response never overwrites a newer
 * one. It is loading until the result for the current key arrives.
 */
export function useQuery<T>(key: string, load: (signal: AbortSignal) => Promise<T>): QueryState<T> {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | undefined>();
  const id = `${key}#${attempt}`;
  const run = useEffectEvent((signal: AbortSignal) => load(signal));

  useEffect(() => {
    const controller = new AbortController();
    run(controller.signal).then(
      (data) => setSettled({ id, data }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setSettled({ id, error: error instanceof Error ? error.message : String(error) });
      },
    );
    return () => controller.abort();
  }, [id]);

  const current = settled?.id === id;
  return {
    data: settled?.data,
    error: current ? settled.error : undefined,
    loading: !current,
    retry: () => setAttempt((n) => n + 1),
  };
}
