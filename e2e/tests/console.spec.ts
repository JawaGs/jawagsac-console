import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("console with every app up", () => {
  test("the shell loads a widget from each remote on the home page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Jawagsac Supply back office" })).toBeVisible();
    await expect(page.getByText("products tracked")).toBeVisible();
    await expect(page.getByText("orders in the last 25 days")).toBeVisible();
  });

  test("navigation moves between the remotes without a page reload", async ({ page }) => {
    await page.goto("/");
    const marker = await page.evaluate(() => ((window as unknown as { __e2eMarker: number }).__e2eMarker = Math.random()));
    const nav = page.getByRole("navigation", { name: "Main" });

    await nav.getByRole("link", { name: "Inventory" }).click();
    await expect(page).toHaveURL(/\/inventory$/);
    await expect(page.getByRole("heading", { name: "Products and stock" })).toBeVisible();
    await expect(page.getByText("Showing 1–10 of 40")).toBeVisible();
    await expect(nav.getByRole("link", { name: "Inventory" })).toHaveAttribute("aria-current", "page");

    await nav.getByRole("link", { name: "Orders" }).click();
    await expect(page.getByRole("heading", { name: "Orders", exact: true })).toBeVisible();
    await expect(page.getByText("Showing 1–10 of 25")).toBeVisible();

    await page.goBack();
    await expect(page.getByRole("heading", { name: "Products and stock" })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __e2eMarker?: number }).__e2eMarker)).toBe(marker);
  });

  test("a deep link renders the owning remote", async ({ page }) => {
    await page.goto("/orders");
    await expect(page.getByText("Showing 1–10 of 25")).toBeVisible();
  });

  test("the status page lists both remotes as loaded, with versions", async ({ page }) => {
    await page.goto("/status");
    for (const name of ["Inventory app", "Orders app"]) {
      const card = page.locator("section").filter({ has: page.getByRole("heading", { name }) });
      await expect(card.getByText("Loaded", { exact: true })).toBeVisible();
      await expect(card.getByText("mf-manifest.json")).toBeVisible();
      await expect(card.getByText(/^\d+\.\d+\.\d+$/)).toBeVisible();
      await expect(card.getByText(/^\d+ ms$/)).toBeVisible();
    }
    await expect(page.getByRole("table", { name: /Shared library versions/ }).getByText("Compatible").first()).toBeVisible();
  });

  test("the home page has no accessibility violations", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("orders in the last 25 days")).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
});

test.describe("console with Orders down (?simulate=orders-down)", () => {
  test("shows the Orders fallback and keeps Inventory working", async ({ page }) => {
    await page.goto("/?simulate=orders-down");
    await expect(page.getByText("Demo: the Orders app is simulated as down")).toBeVisible();
    await expect(page.getByRole("alert").filter({ hasText: "Orders is unavailable right now" })).toBeVisible();
    await expect(page.getByText("products tracked")).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("link", { name: "Inventory" }).click();
    await expect(page.getByText("Showing 1–10 of 40")).toBeVisible();
    await page.getByRole("searchbox", { name: "Search products" }).fill("pallet");
    await expect(page.getByText("Showing 1–4 of 4")).toBeVisible();

    await nav.getByRole("link", { name: "Orders" }).click();
    await expect(page.getByText("Orders is unavailable right now")).toBeVisible();
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  });

  test("the status page reports Orders as unavailable", async ({ page }) => {
    await page.goto("/status?simulate=orders-down");
    const orders = page.locator("section").filter({ has: page.getByRole("heading", { name: "Orders app" }) });
    await expect(orders.getByText("Unavailable, fallback shown")).toBeVisible();
    await expect(orders.getByText("unreachable.invalid")).toBeVisible();
    const inventory = page.locator("section").filter({ has: page.getByRole("heading", { name: "Inventory app" }) });
    await expect(inventory.getByText("Loaded", { exact: true })).toBeVisible();
  });
});
