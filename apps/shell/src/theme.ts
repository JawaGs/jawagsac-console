import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

// index.html sets data-theme before the first paint; this hook reads and
// updates that attribute so React never disagrees with what is on screen.
const listeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};

const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, read);
  const toggle = useCallback(() => {
    const next: Theme = read() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("jw-theme", next);
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
    listeners.forEach((listener) => listener());
  }, []);
  return [theme, toggle];
}
