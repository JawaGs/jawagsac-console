import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Components must style themselves through design tokens only. Raw hex colors
// or Tailwind palette classes (bg-blue-500, text-slate-400, ...) would bypass
// theming, so this test fails if any component file contains one.
const componentsDir = join(import.meta.dirname, ".");
const componentFiles = readdirSync(componentsDir).filter(
  (file) => file.endsWith(".tsx") && !file.includes(".test.") && !file.includes(".stories."),
);

const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white";
const rawPaletteClass = new RegExp(String.raw`\b[a-z-]+-(?:${palette})(?:-\d{2,3})?\b`);
const hexColor = /#[0-9a-fA-F]{3,8}\b/;

describe("components use tokens only", () => {
  it("finds component files to check", () => {
    expect(componentFiles.length).toBeGreaterThan(0);
  });

  it.each(componentFiles)("%s has no raw palette classes or hex colors", (file) => {
    const source = readFileSync(join(componentsDir, file), "utf8");
    expect(source).not.toMatch(rawPaletteClass);
    expect(source).not.toMatch(hexColor);
  });
});
