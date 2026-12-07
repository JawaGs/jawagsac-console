import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

interface IndexEntry {
  id: string;
  title: string;
  name: string;
  type: "story" | "docs";
}

// The story list comes from the built Storybook, so new stories are covered automatically.
const index = JSON.parse(readFileSync(join(import.meta.dirname, "../storybook-static/index.json"), "utf8")) as {
  entries: Record<string, IndexEntry>;
};
const stories = Object.values(index.entries).filter((entry) => entry.type === "story");

for (const theme of ["light", "dark"] as const) {
  test.describe(theme, () => {
    for (const story of stories) {
      test(`${story.title} / ${story.name}`, async ({ page }) => {
        await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`);
        // Storybook adds this class once the story (and its play function) has finished.
        await page.locator("body.sb-show-main").waitFor();
        await page.waitForFunction(() => document.fonts.status === "loaded");
        await expect(page).toHaveScreenshot(`${story.id}--${theme}.png`, { fullPage: true });
      });
    }
  });
}
