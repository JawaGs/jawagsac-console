# Spec: Jawagsac Console — micro-frontend UI platform (Module Federation 2.0 + Vite)

## 1. Goal

A portfolio project that shows how to build and scale a UI platform for several product teams: a shared design system plus independently deployed micro-frontends composed at runtime with Module Federation 2.0 on Vite.

Fictional domain: the internal back-office of Jawagsac Supply (the same brand as the Strangler Fig Migration project). No real brand names anywhere.

Two audiences:

- **Recruiter / client (10-second scan):** open the console, see two apps from two separate deployments working as one, and a "Federation status" panel that shows where each part came from.
- **Technical interviewer:** README with ADRs explaining shared dependencies, versioning, failure handling, type safety and the trade-offs.

## 2. Working rules for the agent

- Work in the phases of section 10. Stop at the end of each phase, show what changed, the command output and screenshots where visual, and wait for my approval.
- Verify every library against its current docs before using it: @module-federation/vite (and the Module Federation 2.0 docs), Vite, Storybook (current major, including its test/a11y integration), Turborepo, pnpm, openapi-typescript, openapi-fetch, MSW, Playwright. Do not rely on memory. If a feature this spec assumes is not supported (see the ⚠ marks), stop and propose the alternative.
- If anything is ambiguous, ask instead of guessing.
- Commit locally per approved phase. Never push until I approve the phase that ships.

## 3. Stack

pnpm workspaces · Turborepo · Vite · React · TypeScript strict · Tailwind CSS v4 · @module-federation/vite · Storybook · Vitest + Testing Library · Playwright · openapi-typescript + openapi-fetch · MSW · GitHub Actions · Vercel. Pin exact versions in package.json; record them in the README.

## 4. Repository layout

```
apps/
  shell/          host: layout, navigation, routing, loads remotes at runtime
  inventory/      remote: products and stock
  orders/         remote: orders list and detail
packages/
  design-system/  tokens, theming, components, Storybook
  api/            openapi.yaml, generated types, typed client, MSW handlers
  config/         shared tsconfig, eslint, tailwind preset
```

Each app runs standalone (`pnpm --filter inventory dev`) and inside the shell.

## 5. Module Federation

- shell is the host; inventory and orders are remotes, each exposing one root component (`./App`) plus, if useful, one small widget for the shell's home page.
- Remotes are loaded at runtime from their manifest (`mf-manifest.json`), with remote URLs from environment variables, so each remote deploys independently and the shell picks up the new version without a rebuild.
- Shared dependencies: react, react-dom and @jawagsac/design-system as singletons with explicit requiredVersion ranges. Document what Module Federation does when a remote asks for an incompatible version (warning, fallback to its own copy, or error) based on the docs, and show it in the status panel (section 7).
- ⚠ Remote types: Module Federation 2.0 can generate and consume types from remotes. Check whether @module-federation/vite supports it. If yes, use it. If not, expose remote prop types from a small shared package and record the decision in an ADR.
- Cross-origin: remotes are served from other domains, so their remoteEntry, manifest and chunks need correct CORS headers (vercel.json). Test this in phase 4.
- Communication between apps: the shell owns routing and theme. Remotes receive what they need via props (base path, theme, current user stub). No global stores shared across apps. Record this as an ADR.

## 6. Design system (packages/design-system)

- Tokens as CSS variables, light and dark themes, exposed to Tailwind v4 via `@theme`. Components use tokens only; add a test that fails on raw palette classes or hex values in component files (same rule as the portfolio).
- Components (keep to this list): Button, TextField, Select, Badge, Card, DataTable (sorting, pagination, empty and loading states), Dialog, Toast, Skeleton.
- Storybook: a story for each component and state, light and dark, with controls and short usage docs. Automated a11y checks on every story with zero violations.
- Unit tests (Vitest + Testing Library) for keyboard behavior and ARIA of Select, DataTable and Dialog.
- Published inside the monorepo as @jawagsac/design-system with a semantic version. A CHANGELOG.md with at least one entry.

## 7. Apps

**Shell**

- Header with brand, navigation (Home, Inventory, Orders, Federation status) and the theme toggle (same no-flash approach as the portfolio).
- Home: short explanation for a non-technical visitor plus one widget from each remote.
- Resilience: each remote loads inside an error boundary with a timeout. If a remote is down, the shell shows a clear fallback ("Orders is unavailable right now") and the rest keeps working. Provide a demo switch (`?simulate=orders-down`) that points the shell at a dead URL for that remote.
- Federation status page: for each remote: name, URL it was loaded from, its version and build time (from the manifest or an exposed meta module), load time and status (loaded / fallback). For each shared dependency: the version the host provides and the version each remote requires. Written so a recruiter understands it.

**Inventory:** DataTable of ~40 products (name, category, stock, price, status badge), filter by category, search, sort, pagination; a "low stock" badge rule.

**Orders:** list of ~25 orders with status filter, and a detail view in a Dialog.

Both remotes use only design-system components and the typed API client.

## 8. Typed API client (packages/api)

- openapi.yaml (OpenAPI 3.1) for `GET /products`, `GET /orders`, `GET /orders/{id}` with query params for filters.
- Types generated with openapi-typescript; client built with openapi-fetch. Generation runs as a Turborepo task; generated files are committed and a CI check fails if they are out of date.
- MSW handlers typed against the generated types serve the data in dev and in the deployed demo (no real backend). Changing the spec without updating handlers or callers must fail typecheck. Record "MSW instead of a backend" in an ADR.

## 9. Quality and CI

- GitHub Actions: install, then `turbo run lint typecheck test build`, the Storybook a11y checks, the API codegen check and the visual regression job.
- Visual regression: Playwright screenshots of the Storybook stories in light and dark, compared against committed baselines.
- E2E (Playwright): the shell loads both remotes; navigation works; the orders-down simulation shows the fallback without breaking Inventory; the status page lists both remotes. Run it against local builds and, in phase 4, production.

## 10. Phases and time budget (≈22 h: Sat 8 h, Sun 8 h, weekdays 6 h)

1. **Federation core (Sat, ~8 h).** Monorepo with pnpm + Turborepo + shared config; minimal design-system package (Button, Card, tokens); shell + both remotes loaded at runtime from manifests; shared singletons; both remotes also run standalone. Done = works with production builds served locally on three ports. This phase alone is the evidence for the NetBox interview.
2. **Design system + remote UIs (Sun, ~8 h).** Full component list, tokens, theming, Storybook with a11y checks, unit tests; Inventory and Orders built with it.
3. **Typed API (weekday, ~3 h).** OpenAPI spec, codegen, typed client, MSW, wired into both remotes.
4. **Resilience, status page, deploy (weekday, ~3 h).** Error boundaries and the down-simulation, Federation status page, four Vercel projects (shell, inventory, orders, Storybook) with CORS headers, E2E against production.
5. **CI, visual regression, README (only if time is left).** GitHub Actions, visual regression, README with ADRs, portfolio card. If time runs out, cut in this order: visual regression → status page shared-dependency versions → the Orders detail dialog. Never cut resilience or the README.

## 11. README structure

- Pitch, live demo links (shell, Storybook), screenshot of the status page.
- Problem: several teams shipping UI independently without breaking each other.
- Architecture diagram (Mermaid): shell, remotes, design system, API package.
- ADRs, each with the rejected alternative: Module Federation vs. monolith vs. iframes · runtime manifests vs. build-time remotes · singleton shared deps and version ranges · props over a shared global store · remote type strategy · MSW instead of a backend · tokens-only components.
- Failure modes and how the shell handles them.
- Testing strategy (unit, a11y, visual, E2E, codegen check).
- What I'd do with more time.
- How to run locally.

## 12. Definition of done

- `turbo run lint typecheck test build` passes; zero a11y violations in Storybook.
- Each app deploys and runs on its own; the shell loads both remotes in production.
- `?simulate=orders-down` shows the fallback in production.
- Production URLs checked manually (desktop and phone).
- README complete with ADRs; no real brand names.
