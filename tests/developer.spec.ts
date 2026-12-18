import { expect, test } from "@playwright/test";
import { countries } from "../lib/countries";

test("the dial picker lists every flag and supports mobile, search and keyboard selection", async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("/#enquiry");
  const button = page.locator(".vh-dial");
  const picker = page.locator(".vh-country-menu");
  await button.click();
  const search = picker.getByRole("combobox");
  await expect(search).toBeFocused();
  await expect(picker.getByRole("option")).toHaveCount(countries.length);
  const flags = picker.locator("img");
  expect(await flags.evaluateAll(nodes => nodes.map(n => n.getAttribute("data-vh-flag"))))
    .toEqual(countries.map(([code]) => "/developer/flags/" + code.toLowerCase() + ".svg"));
  await page.setViewportSize({width: 390, height: 341});
  await expect(picker).toBeInViewport({ratio: .99});
  await search.fill("no such place");
  await expect(picker.getByRole("status")).toBeVisible();
  await search.fill("+94");
  await expect(picker.getByRole("option")).toHaveText("Sri Lanka+94");
  await expect(picker.getByRole("option").locator("img")).toHaveAttribute("src", "/developer/flags/lk.svg");
  await search.press("Enter");
  await expect(button).toHaveText("+94");
  await expect(button).toBeFocused();
  await expect(page.locator('[name="phone_country"]')).toHaveValue("LK");
  await button.click();
  await search.fill("uae");
  await expect(picker.getByRole("option")).toHaveText("United Arab Emirates+971");
  await search.press("Escape");
  await expect(picker).toHaveCount(0);
  await expect(button).toHaveText("+94");
  await button.click();
  await search.fill("United");
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(button).toHaveText("+44");
});

test("the centred enquiry reveals once and the footer owns the credentials and panorama", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".vh-hero [data-vh-reveal]")).toHaveCount(0);
  const form = page.locator("#enquiry");
  const reveal = () => form.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect(form).toHaveCSS("opacity", "0");
  await reveal();
  await expect.poll(() => form.evaluate(el => el.getAnimations().length)).toBe(1);
  await expect(form).toHaveCSS("opacity", "1");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(form).not.toBeInViewport();
  await reveal();
  await expect(form).toBeInViewport();
  expect(await form.evaluate(el => el.getAnimations().length)).toBe(0);

  const footer = page.getByRole("contentinfo");
  await expect(form.getByRole("heading")).toHaveText("Express your interest");
  await expect(footer.locator(".vh-footer-bottom a")).toHaveText(["Terms & Conditions", "Privacy Policy"]);
  await expect(footer.locator(".vh-logos img")).toHaveCount(3);
  await expect(footer.locator(".vh-awards-list article")).toHaveCount(2);
  const panorama = footer.locator(".vh-footer-panorama");
  await panorama.scrollIntoViewIfNeeded();
  await panorama.evaluate(el => (el as HTMLImageElement).decode());
  await expect(panorama).toHaveCSS("opacity", "0.15");
  for (const width of [390, 768, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    const box = (await form.boundingBox())!;
    expect(Math.abs(box.x * 2 + box.width - width)).toBeLessThan(1);
    expect(box.width).toBeLessThanOrEqual(688);
    const image = (await panorama.boundingBox())!;
    expect(Math.abs(image.x * 2 + image.width - width)).toBeLessThan(1);
    expect(image.width).toBeCloseTo(Math.min(1000, Math.max(Math.min(width * .92, 640), width * .64)), 1);
    expect(await footer.evaluate(el => el.scrollWidth)).toBe(width);
    const legal = (await footer.getByRole("navigation", { name: "Legal" }).boundingBox())!;
    const controls = (await page.locator(".vh-page-controls").boundingBox())!;
    expect(legal.x + legal.width).toBeLessThan(controls.x);
  }
});
