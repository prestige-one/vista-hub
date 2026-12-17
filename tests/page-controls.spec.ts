import { test, expect } from "@playwright/test";

test("cookie descriptions reset on open and only explicit choices persist", async ({ page, context }) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Cookie preferences" });
  const modal = page.getByRole("dialog", { name: "Cookie preferences" });
  const analytics = modal.getByRole("switch", { name: "Analytics cookies" });
  const marketing = modal.getByRole("switch", { name: "Marketing cookies" });
  await open.click();
  await expect(modal.locator("details")).toHaveCount(4);
  await expect(modal.locator("details[open]")).toHaveCount(0);
  await expect(modal.locator("input:checked")).toHaveCount(0);
  await expect(modal.getByText("Always active")).toBeVisible();
  for (const summary of await modal.locator("summary").all()) await summary.click();
  await expect(modal.locator("details[open]")).toHaveCount(4);
  await analytics.check();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  expect((await context.cookies()).find(c => c.name === "vh_cookie_preferences")).toBeUndefined();

  await open.click();
  await expect(modal.locator("details[open]")).toHaveCount(0);
  await expect(analytics).not.toBeChecked();
  await marketing.check();
  await modal.getByRole("button", { name: "Save preferences" }).click();
  await expect(modal).toBeHidden();
  const saved = (await context.cookies()).find(c => c.name === "vh_cookie_preferences")!;
  expect(saved.expires - Date.now() / 1000).toBeGreaterThan(179 * 86400);
  await page.reload();
  await open.click();
  await expect(marketing).toBeChecked();
  await expect(modal.locator("input:checked")).toHaveCount(1);
  await modal.getByRole("button", { name: "Accept all" }).click();
  await open.click();
  await expect(modal.locator("input:checked")).toHaveCount(3);
  await modal.getByRole("button", { name: "Decline optional" }).click();
  await open.click();
  await expect(modal.locator("input:checked")).toHaveCount(0);
});

test("mobile page tools leave credits accessible and return to the top", async ({page}) => {
  await page.setViewportSize({width: 320, height: 568});
  await page.goto("/#vh-location");
  const top = page.getByRole("button", {name:"Back to top"});
  await expect(top).toBeVisible();
  const credits = page.locator(".vh-credits");
  await expect(credits).toBeVisible();
  const rect = (await credits.boundingBox())!;
  expect(rect.x + rect.width).toBeLessThan((await top.boundingBox())!.x);
  await page.locator(".vh-page-cookies").click();
  await page.locator(".vh-cookie-category summary").last().click();
  await expect(page.locator(".vh-cookie-dialog details[open]")).toHaveCount(1);
  await page.getByRole("button", {name:"Save preferences"}).click();
  await expect(page.locator(".vh-dialog")).toBeHidden();
  await top.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(top).toBeHidden();
  await expect(page.locator(".vh-logo")).toBeFocused();
});
