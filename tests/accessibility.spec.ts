import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [390, 1366]) {
  test("accessibility scan at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/#vh-location");
    await expect(page.locator(".vh-marker")).toHaveCount(10);
    await page.evaluate(() => document.fonts.ready);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(issue => [issue.id, issue.nodes.map(n => n.target)])).toEqual([]);
  });
}
