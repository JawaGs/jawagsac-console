# Jawagsac Console: a micro-frontend UI platform

A back office built by several teams that ship on their own schedules. A shared design system plus independently
deployed apps, composed in the browser at runtime with **Module Federation 2.0 on Vite**.

**Live demo: https://jawagsac-console.vercel.app** · **Storybook: https://jawagsac-storybook.vercel.app**

Try it:

- [`/status`](https://jawagsac-console.vercel.app/status): where each part of the page came from, which version it
  is, how long it took to load, and which shared libraries each app accepts.
- [`/?simulate=orders-down`](https://jawagsac-console.vercel.app/?simulate=orders-down): the Orders app is pointed at
  an address that doesn't exist. The console shows a fallback for Orders and everything else keeps working.
- The remotes also run on their own: [Inventory](https://jawagsac-inventory.vercel.app) ·
  [Orders](https://jawagsac-orders.vercel.app).

![Federation status page in production](docs/screenshots/federation-status.png)

---

## 1. The problem

Several product teams ship UI into one back office. In a single frontend codebase they share one release train: a
change in Orders waits for Inventory's release, one team's regression blocks everyone's deploy, and upgrading React or
the component library has to happen everywhere at once.

The goal here is the opposite, without giving up a consistent product:

- each team **builds, tests and deploys its app on its own**, and the console picks up the new version without being
  rebuilt;
- users see **one application**: one design system, one theme, one navigation, one copy of React;
- **one app failing never takes the others down**;
- contracts between the pieces (component props, API) are **checked at compile time**, not discovered in production.

## 2. Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser: one page"]
        Shell["shell (host)<br/>layout, routing, theme,<br/>error boundaries"]
        Inv["inventory/App, inventory/Widget"]
        Ord["orders/App, orders/Widget"]
        SW["MSW service worker<br/>(mock /api)"]
    end
    Shell -->|"loadRemote() at runtime"| Inv
    Shell -->|"loadRemote() at runtime"| Ord
    Inv -.->|"typed client: GET /api/products"| SW
    Ord -.->|"typed client: GET /api/orders"| SW

    ShellDeploy["jawagsac-console.vercel.app"] --> Shell
    InvDeploy["jawagsac-inventory.vercel.app<br/>mf-manifest.json"] --> Inv
    OrdDeploy["jawagsac-orders.vercel.app<br/>mf-manifest.json"] --> Ord

    DS["@jawagsac/design-system<br/>tokens + components<br/>(shared singleton)"] --- Shell
    DS --- Inv
    DS --- Ord
    API["@jawagsac/api<br/>openapi.yaml → types,<br/>client, MSW handlers"] --- Inv
    API --- Ord
    API --- SW
```

```
apps/
  shell/          host: layout, navigation, routing, theme, loads remotes at runtime, Federation status page
  inventory/      remote: products and stock (exposes ./App and ./Widget)
  orders/         remote: orders list and detail (exposes ./App and ./Widget)
packages/
  design-system/  tokens, theming, 9 components, Storybook, visual baselines
  api/            openapi.yaml, generated types, typed client, MSW handlers and fixtures
  config/         shared tsconfig, ESLint config, Tailwind preset
e2e/              Playwright tests for the composed console
```

**How a page is put together**

1. The shell starts, registers the two remotes with the Module Federation runtime (URLs from `VITE_*_MANIFEST_URL`)
   and starts the mock API.
2. When a route or widget needs, say, `orders/App`, the runtime fetches `orders`' `mf-manifest.json`, then its
   `remoteEntry.js` and the chunks for that module, from the Orders deployment.
3. React, React DOM and the design system are **not** downloaded again: the runtime hands the remote the shell's copies.
4. The remote renders inside a `RemoteSlot`: an error boundary with an 8-second timeout. The shell passes it
   `basePath`, `theme` and the current user as props.

## 3. Architecture decisions

Each decision lists the alternative I rejected and why.

### ADR 1: Module Federation, not a monolith or iframes

**Decision.** Compose the apps at runtime with Module Federation 2.0 (`@module-federation/vite`).

- **Monolith (one app, folders per team).** It is simpler and the right default for one or two teams. Rejected here
  because it couples release cycles, which is the problem this project is about.
- **iframes.** Strong isolation, but each frame is its own document: separate React and design-system downloads, no
  shared theme or focus management, awkward routing and resizing, and screen readers treat each frame as a separate
  page. It trades a product problem for an isolation guarantee we don't need between internal teams.
- **Module Federation.** One document, one React, shared design system, and code from other origins loaded on demand.
  The cost: a runtime contract between deployments (shared versions, exposed modules), which ADRs 3–5 manage.

### ADR 2: Runtime manifests, not build-time remote URLs

**Decision.** The shell knows each remote by the URL of its `mf-manifest.json`. It reads the manifest in the browser,
when the remote is first needed.

- **Build-time remotes** (`remoteEntry.js` at a fixed, versioned URL baked into the shell): every remote release would
  need a shell rebuild, which is the coupling we're removing.
- **Manifests** describe the remote's current entry, chunks, shared dependencies, version and build time. A remote
  deploys, the manifest at the same URL changes, and the next page load uses it. Verified locally: rebuilding only
  Inventory changed what the shell rendered, with the shell's files untouched.
- `mf-manifest.json` and `remoteEntry.js` are served with `Cache-Control: max-age=0, must-revalidate` so new versions
  are seen immediately. Hashed chunks are `immutable`.
- **Trade-off:** the shell can't pin a remote to a version. A broken remote release reaches users immediately, so each
  remote is tested on its own before deploying. Rollback means redeploying the previous remote build, which is instant
  on Vercel. Version pinning (a manifest per release plus a version map in the shell) is in "With more time".

### ADR 3: Singleton shared dependencies with explicit version ranges

**Decision.** `react`, `react-dom` and `@jawagsac/design-system` are shared as `singleton: true` with an explicit
`requiredVersion` in every app (`^19.3.0`, `^0.2.0`). No `strictVersion`.

- **Why singletons:** two copies of React on one page break hooks and context. Two copies of the design system mean
  double the CSS and components that don't share state (one toast region, one theme).
- **What happens on a mismatch.** The docs only say "a warning will be given", so I read the runtime source
  (`runtime-core/utils/share.js`) and tested it:
  - singleton, requirement not met, `strictVersion: false`: **the remote still gets the host's copy** and the runtime
    logs a warning. Tested with an Orders build requiring React `^20.0.0`: it rendered with the shell's React 19.3.1,
    logged `Version 19.3.1 from shell of shared singleton module react does not satisfy the requirement of orders
    which needs ^20.0.0`, and only one copy of React was loaded;
  - singleton with `strictVersion: true`: the runtime **throws**, so that remote fails and the shell shows its fallback;
  - not a singleton: the remote uses a satisfying version if one is shared, otherwise **its own bundled copy**.
- I chose warn-and-share over strict because a minor/patch mismatch in React is almost always harmless, and failing
  closed would turn a dependency bump into an outage. The status page makes mismatches visible instead.
- **Design system versioning:** it is `0.x`, where a minor bump may break the API, so the ranges are `^0.2.0` (not
  `^0`). Changes are recorded in [`packages/design-system/CHANGELOG.md`](packages/design-system/CHANGELOG.md).
- **`shareStrategy: "loaded-first"`.** The default (`version-first`) downloads every remote's entry at startup to
  negotiate versions, so one remote being down adds errors and latency to every page. `loaded-first` fetches a remote
  only when it is used. See "Gotchas" for what this changes in the Vite plugin.

### ADR 4: Props over a shared global store

**Decision.** The shell owns routing (React Router 8) and the theme. Remotes get what they need as props
(`basePath`, `theme`, `user`). There is no store shared across apps.

- **A shared store** (one Redux/Zustand instance on the page) becomes an undeclared API: any app can read or write
  any slice, its shape can't change without coordinating every team, and it has to be a shared singleton too.
- **Props** make the contract explicit and typed (ADR 5). A remote is a function of its props, so it renders the same
  standalone (its `main.tsx` passes defaults) and inside the shell.
- React Router is **not shared**: remotes don't import it, so teams never have to agree on a router version.
- Data that many apps need (orders, products) comes from the API, not from another app's memory.

### ADR 5: Remote types from Module Federation's own type generation

**Decision.** Use MF 2.0's `dts` support. Each remote's build emits `@mf-types.zip` next to its manifest.
`pnpm --filter @jawagsac/shell types:pull` downloads them into `apps/shell/@mf-types`, which is **committed**.

- The spec's fallback was a hand-written package of prop types. Not needed: `@module-federation/vite` 1.25 supports
  `dts` (its `pluginDts` wraps `@module-federation/dts-plugin`).
- The shell maps every exposed module to its type (`RemoteModules` in `apps/shell/src/remotes.ts`), and `RemoteSlot`
  takes `props` typed from the remote's own component. Verified: passing `{ basePath }` without `theme` and `user` to
  `orders/App` fails `tsc`.
- **Why commit the pulled types:** by default MF only fetches types in dev. Pulling them at build time would make the
  shell's build depend on the remotes being online. Committed types keep the shell buildable on its own, and a type
  change in a remote shows up as a reviewable diff when someone runs `types:pull`.
- **Trade-off:** the committed types can go stale. A CI job that pulls from the deployed remotes and fails on a diff
  is in "With more time".

### ADR 6: MSW instead of a backend

**Decision.** There is no server. The API is defined in `packages/api/openapi.yaml` (OpenAPI 3.1) and served in the
browser by Mock Service Worker, with handlers typed against the generated types.

- **A real backend** would add hosting, a database and a second deploy pipeline. None of that shows anything about a
  UI platform.
- **Static JSON files** would skip query parameters, 404s and latency, and nothing would keep them in line with the
  contract.
- MSW plus a contract gives real `fetch` calls, real loading and error states (250 ms latency), a typed 404 for
  unknown orders, and the same handlers in the demo, in dev and in Node tests (`msw/node`).
- **Service workers and federation:** a service worker intercepts requests from the page it controls, whichever script
  made them. So the **page owner** starts MSW: the shell, or a remote running standalone. Remotes loaded into the shell
  never start a worker: the shell's answers their requests. Verified: all `/api` responses in the composed page report
  `fromServiceWorker() === true`.
- **Contract enforcement:** `openapi-typescript` generates `src/generated/schema.ts` (committed). `codegen:check` fails
  CI when it is stale. Handlers use `openapi-msw`, callers use `openapi-fetch`. Renaming a field or query parameter in
  the YAML breaks the handlers, the fixtures and every caller at compile time. Tested by renaming `total` to
  `grandTotal` and `search` to `q`.
- Swapping in a real backend means pointing `createApiClient()` at it and not starting the worker. The callers don't
  change.

### ADR 7: Components use design tokens only

**Decision.** Colors exist only as CSS variables in `tokens.css` (one set per theme), mapped to Tailwind utilities with
`@theme inline`. Tailwind's default palette is cleared with `--color-*: initial`, so `bg-blue-500` doesn't exist. A
test also fails if a component file contains a palette class or a hex color.

- **Raw palette classes** spread across teams' code make theming and rebranding a search-and-replace across repos,
  and dark mode a second set of classes per element.
- With tokens, dark mode is one attribute (`data-theme="dark"` on `<html>`, set before first paint) and every app,
  including remotes from other deployments, follows it.
- Contrast is checked by axe in both themes on every Storybook story.

## 4. Failure modes and how the shell handles them

| Failure | What the user sees | How |
|---|---|---|
| A remote's deployment is down (manifest or entry unreachable) | That area shows "Orders is unavailable right now" with **Try again**. Navigation, other remotes and the theme keep working. | `RemoteSlot` error boundary; `loadRemote` rejects; `?simulate=orders-down` reproduces it with a `.invalid` URL |
| A remote is reachable but hangs | Same fallback after 8 s; the rest of the page is already usable | `withTimeout` around `loadRemote` (`REMOTE_LOAD_TIMEOUT_MS`). Tested with a server that accepts connections and never answers |
| A remote throws while rendering | Fallback for that area only | Same error boundary |
| A remote recovers | **Try again** loads it without a page reload | A fresh `React.lazy` replaces the one that remembered the failure |
| A remote requires a shared version the shell doesn't have | The app works with the shell's copy; the status page shows "Mismatch, warning logged" | Singleton without `strictVersion` (ADR 3) |
| An API request fails | "The product list could not be loaded" with **Try again**, inside the remote | `useQuery` error state |
| An order id doesn't exist | The dialog shows the API's problem detail | Typed 404 from the contract |

Visibility: the [status page](https://jawagsac-console.vercel.app/status) shows, per remote, the URL, version and build
time (stamped into `mf-manifest.json` at build), load time and status.

## 5. Testing strategy

| Layer | What | Where / tool |
|---|---|---|
| Unit | Keyboard behavior and ARIA of Select (WAI-ARIA combobox), DataTable (sorting, `aria-sort`, pagination, empty, loading) and Dialog (focus trap, Escape, focus return, inert page) | Vitest **browser mode in real Chromium**: jsdom has no `<dialog>.showModal()` |
| Unit | Tokens-only rule; shell routing; API filters | Vitest |
| Contract | The typed client against the typed MSW handlers (both sides of `openapi.yaml`) | Vitest + `msw/node` |
| Integration | Inventory and Orders fetch, filter and open details through the real handlers | Vitest + Testing Library + `msw/node` |
| Accessibility | axe on **every Storybook story in light and dark** (`a11y.test: "error"`), 76 checks | `@storybook/addon-vitest` + `@storybook/addon-a11y`, one Vitest project per theme |
| Visual | A screenshot of every story in light and dark, compared with committed Linux baselines | Playwright `toHaveScreenshot` against the built Storybook |
| Codegen | Generated API types match `openapi.yaml` | `openapi-typescript --check` |
| E2E | The shell loads both remotes; navigation without reloads; deep links; status page; axe on the home page; `?simulate=orders-down` shows the fallback and Inventory keeps working. Desktop and phone. | Playwright, against local production builds on three ports and against production |

I checked that the safety nets actually catch failures: a low-contrast `oklch` color and an unnamed button fail the
Storybook a11y run, and changing one token fails exactly the 10 light-theme stories that use it.

**CI** (`.github/workflows/ci.yml`): install → `turbo run lint typecheck test build` → Storybook a11y → codegen check;
E2E against local builds; visual regression in the `mcr.microsoft.com/playwright` container. The
**Update visual baselines** workflow (manual) regenerates the Linux screenshots in that same container and commits
them. **E2E (production)** runs weekly and on demand against the live URLs.

## 6. Gotchas found

- **`loaded-first` + runtime `loadRemote()` = "Failed to locate remote" (`RUNTIME-004`).** With that strategy the Vite
  plugin initializes the host with `remotes: []` and only registers remotes it finds in static
  `import "remote/expose"` statements. A shell that loads remotes with `loadRemote()` must register them itself
  (`registerRemotes` in `initRemotes()`), which is also where the `?simulate` URL swap happens.
- **openapi-fetch loses excess-property checks on query objects.** Renaming `search` to `q` in the spec still compiled
  the call `GET("/products", { params: { query: { search } } })`. The fix is annotating the object with
  `QueryParams<"/products">` (exported by `@jawagsac/api`), after which the rename fails with `TS2353`.
- **openapi-fetch captures `fetch` when the client is created**, before `msw/node` patches it in tests. The client
  passes `fetch: (r) => globalThis.fetch(r)` so the lookup happens per call.
- **Manifest `additionalData`** is called twice: once with the manifest as `stats` (and `manifest` undefined), once for
  `mf-stats.json`. To stamp the build time into the manifest, mutate `stats`.
- **Vite preview servers outlive `pkill -f "vite preview"`** (the process is `node …/vite.js preview`). An "Orders is
  down" test once passed against a stale server. Kill by port.
- **Vercel and pnpm 12:** Vercel picks pnpm from the lockfile version and doesn't read `devEngines`. The root
  `package.json` also sets `packageManager`, and the projects set `ENABLE_EXPERIMENTAL_COREPACK=1`.

## 7. What I'd do with more time

- **Version pinning and instant rollback per remote:** publish a manifest per release (`/v/0.3.1/mf-manifest.json`)
  and have the shell read a small version map (Edge Config or a JSON file), so a bad remote release can be rolled back
  or canaried without redeploying anything.
- **Check remote types in CI:** pull `@mf-types` from the deployed remotes in CI and fail on a diff with the committed
  copy, so a breaking prop change is caught before the shell deploys.
- **Errors and timing per remote in real monitoring:** send the status page's data (load time, failures, version
  mismatches) to RUM with the remote name and version as tags.
- **Narrower CORS:** remotes allow `*` because their assets are public and preview URLs vary. In production I'd allow
  the console's origins explicitly.
- **A shared toast and notification channel** owned by the shell (passed as a prop), instead of each remote mounting
  its own provider.

## 8. Run it locally

Requirements: Node 22.22+ and pnpm 12 (the repo pins `pnpm@12.26.0`).

```sh
pnpm install
pnpm dev                       # shell :5173, inventory :5174, orders :5175 (dev servers)
pnpm --filter @jawagsac/inventory dev   # one remote on its own
pnpm storybook                 # :6006
```

Production builds on three ports, the way they're deployed:

```sh
pnpm build
pnpm preview                   # shell :4173, inventory :4174, orders :4175
```

| Command (root) | |
|---|---|
| `pnpm lint` / `pnpm typecheck` / `pnpm test` / `pnpm build` | Turborepo across all packages |
| `pnpm test:stories` | Storybook stories rendered in Chromium and checked with axe, light and dark |
| `pnpm test:visual` | Visual regression (local runs compare against your own `darwin`/`win32` baselines; create them with `pnpm --filter @jawagsac/design-system test:visual:update`) |
| `pnpm test:e2e` | Builds, starts the three previews, runs Playwright (desktop + phone) |
| `BASE_URL=https://jawagsac-console.vercel.app pnpm --filter @jawagsac/e2e test:e2e:prod` | Same suite against production |
| `pnpm codegen` / `pnpm codegen:check` | Regenerate API types from `openapi.yaml` / check they're current |
| `pnpm --filter @jawagsac/shell types:pull` | Pull remote types (needs the remotes running on 4174/4175) |

**Deployment:** four Vercel projects from this repo, each with its Root Directory: `jawagsac-console` (`apps/shell`,
env `VITE_INVENTORY_MANIFEST_URL` and `VITE_ORDERS_MANIFEST_URL`), `jawagsac-inventory` (`apps/inventory`),
`jawagsac-orders` (`apps/orders`) and `jawagsac-storybook` (`packages/design-system`). Headers (CORS, caching) live
in each `vercel.json`.

## 9. Versions

Pinned exactly in each `package.json`.

| Tool | Version |
|---|---|
| Node.js | 22.22+ locally, 24.x on Vercel and CI |
| pnpm | 12.26.0 |
| Turborepo | 2.11.14 |
| Vite | 8.4.1 |
| React / React DOM | 19.3.1 |
| React Router | 8.5.3 |
| TypeScript | 6.0.3 (7.x is not supported by typescript-eslint 8.74) |
| @module-federation/vite | 1.25.3 (runtime 2.9.5) |
| Tailwind CSS | 4.3.5 |
| Storybook | 11.0.3 (addon-a11y, addon-vitest, addon-docs) |
| Vitest | 5.1.2 (browser mode with Playwright) |
| Testing Library (React) | 16.3.3 |
| Playwright | 1.65.2 |
| axe-core/playwright | 4.14.1 |
| openapi-typescript | 7.13.0 |
| openapi-fetch | 0.17.0 |
| MSW | 3.0.9 |
| openapi-msw | 2.1.1 |
| ESLint / typescript-eslint | 10.16.0 / 8.74.0 |

---

*Jawagsac Supply is a fictional brand. All products, customers and copy are made up.*
