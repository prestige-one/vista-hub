import { expect, test } from "@playwright/test";

test("only the closing phrase slides in, then Vista Hub shimmers in view", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const heading = page.locator("#vh-partners h2");
  const phrase = heading.locator(".vh-char-slide");
  await expect(phrase).toHaveAttribute("data-vh-ready", "");
  await expect(phrase).toHaveCSS("opacity", "0");
  await expect(heading).toHaveCSS("opacity", "0");
  const reveal = () => heading.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await reveal();
  await expect(phrase).toHaveAttribute("data-vh-phase", "sliding");
  await expect(phrase.locator(".vh-char-word > span").first()).toHaveCSS("animation-name", "vh-char-slide-in");
  await expect(phrase).toHaveAttribute("data-vh-phase", "complete");
  await expect(heading).toHaveCSS("opacity", "1");
  await expect(phrase).toHaveText("Vista Hub is where that presence finds its address.");
  await expect(page.locator(".vh-char-word")).toHaveCount(0);
  const highlight = phrase.locator(".vh-text-shimmer");
  await expect(highlight).toHaveText("Vista Hub");
  await expect(highlight).toHaveCSS("animation-play-state", "running");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(highlight).toHaveCSS("animation-play-state", "paused");
  await reveal();
  await expect(highlight).toHaveCSS("animation-play-state", "running");
  await expect(phrase).toHaveAttribute("data-vh-phase", "complete");
});

test("mobile reduced motion keeps both sentences readable and preserves the light blue", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#vh-partners");
  const phrase = page.locator(".vh-char-slide");
  await expect(phrase).toHaveCSS("opacity", "1");
  await expect(phrase.locator(".vh-text-shimmer")).toHaveCSS("animation-name", "none");
  await expect(phrase).toHaveCSS("color", "rgb(32, 72, 164)");
  await expect(page.locator(".vh-standard h2 span")).toHaveCSS("color", "rgb(32, 72, 164)");
  await expect(page.locator(".vh-amenities-heading h2 span")).toHaveCSS("color", "rgb(131, 213, 255)");
});
