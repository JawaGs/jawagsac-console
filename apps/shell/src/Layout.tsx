import { Button } from "@jawagsac/design-system";
import { Link, NavLink, Outlet } from "react-router";
import { remoteLabels, simulatedDown, type RemoteAppProps } from "./remotes";
import { useTheme } from "./theme";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/inventory", label: "Inventory" },
  { to: "/orders", label: "Orders" },
  { to: "/status", label: "Federation status" },
] as const;

const currentUser = { name: "Avery Quinn", role: "Operations lead" };

/** Props every remote app receives from the shell. */
export function useRemoteProps(basePath: string): RemoteAppProps {
  const [theme] = useTheme();
  return { basePath, theme, user: currentUser };
}

export function Layout() {
  const [theme, toggleTheme] = useTheme();

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-6 py-3">
          <Link to="/" className="font-semibold tracking-tight">
            Jawagsac Console
          </Link>
          <nav aria-label="Main" className="order-last -mx-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:mx-0 sm:w-auto sm:flex-1">
            {navItems.map((item) => (
              // NavLink sets aria-current="page" on the active item; "/" only matches the home page.
              <NavLink
                key={item.to}
                to={item.to}
                className="shrink-0 rounded-md px-3 py-1.5 text-sm text-muted hover:bg-surface-raised hover:text-text aria-[current=page]:bg-surface-raised aria-[current=page]:text-text"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Button
            className="ml-auto sm:ml-0"
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? "Light theme" : "Dark theme"}
          </Button>
        </div>
        {simulatedDown && (
          <div role="note" className="border-b border-warning bg-warning/15 px-6 py-2 text-center text-sm">
            Demo: the {remoteLabels[simulatedDown]} app is simulated as down. The rest of the console keeps working.{" "}
            {/* Full page load on purpose: the simulation is chosen when the console starts. */}
            <a href="/" className="font-medium underline">
              End simulation
            </a>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
