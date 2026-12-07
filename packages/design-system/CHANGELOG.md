# Changelog

All notable changes to `@jawagsac/design-system`. The package follows [Semantic Versioning](https://semver.org/):
while it is `0.x`, a minor bump may break consumers, so apps share it with a `^0.MINOR.0` range.

## 0.2.0

### Added

- `TextField` with label, hint and error (`aria-describedby`, `aria-invalid`).
- `Select`: WAI-ARIA select-only combobox with full keyboard support and type-ahead.
- `Badge` with `neutral`, `info`, `success`, `warning` and `danger` tones.
- `DataTable`: sorting (`aria-sort`), pagination, empty and loading states.
- `Dialog` on the native `<dialog>` element: focus trap, Escape, focus return.
- `ToastProvider` / `useToast`: notifications in a polite live region.
- `Card` `titleAs` prop to render the title as `h1`/`h2`/`h3`.
- `Skeleton` placeholder (hidden from assistive tech, no pulse with reduced motion).
- Storybook with a story per component and state; every story is checked with axe in light and dark.

## 0.1.0

### Added

- Design tokens as CSS variables with light and dark themes, mapped to Tailwind v4 with `@theme`.
- `Button` and `Card`.
- Test that fails if a component uses raw palette classes or hex colors.
