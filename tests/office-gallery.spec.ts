import { expect, test } from "@playwright/test";

test("interiors sit before amenities and include all six photos", async ({ page }) => {
  await page.goto("/");
  const gallery = page.locator("#interiors");
  await expect(gallery.locator(".vh-room img[src]")).toHaveCount(0);
  await page.getByRole("contentinfo").getByRole("link", { name: "Offices", exact: true }).click();
  await expect(page).toHaveURL(/#interiors$/);
  await expect(gallery.getByText("Grade A Corporate Offices")).toBeInViewport();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(gallery.locator(".vh-room img[src]")).toHaveCount(4);
  await gallery.locator(".vh-room img").evaluateAll(images => Promise.all(images.map(el => (el as HTMLImageElement).decode())));
  await expect(page.locator("#partners + #interiors + #amenities")).toHaveCount(1);
  await expect(gallery.getByRole("heading")).toHaveText("Lead with ambition");
  await expect(gallery.locator(".vh-room")).toHaveCount(4);
  const all = gallery.getByRole("button", { name: "View Gallery", exact: true });
  await all.click();
  const viewer = page.getByRole("dialog", { name: "Office interiors" });
  const photos = viewer.locator(".vh-office-sheet img");
  await expect(photos).toHaveCount(6);
  const files = await photos.evaluateAll(images => Promise.all(images.map(async el => {
    const image = el as HTMLImageElement;
    await image.decode();
    return image.getAttribute("src");
  })));
  expect(files).toEqual(["private-office", "interior-1", "boardroom", "executive-office", "reception-lounge", "open-plan-office"]
    .map(name => "/interiors/" + name + ".webp"));
  await viewer.getByRole("button", { name: "The Reception Lounge" }).click();
  const detail = viewer.locator(".vh-office-detail");
  await expect(detail).toContainText("5 / 6");
  await page.keyboard.press("ArrowRight");
  await expect(detail).toContainText("The Open-Plan Office");
  await expect(detail).toContainText("6 / 6");
  await page.keyboard.press("ArrowRight");
  await expect(detail).toContainText("The Private Office");
  await page.keyboard.press("ArrowLeft");
  await expect(detail).toContainText("The Open-Plan Office");
  await viewer.getByRole("button", { name: "All photos" }).click();
  await expect(photos).toHaveCount(6);
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(all).toBeFocused();
  await gallery.getByRole("button", { name: "The Boardroom" }).click();
  await expect(detail).toContainText("The Boardroom");
  await viewer.getByRole("button", { name: "Next photo" }).click();
  await expect(detail).toContainText("The Executive Office");
  await viewer.getByRole("button", { name: "Close gallery" }).click();
  await expect(viewer).toBeHidden();
});

test("map heading stays on two lines and headings omit full stops", async ({ page }) => {
  await page.goto("/#location");
  await page.evaluate(() => document.fonts.ready);
  const title = page.locator("#vh-location-title");
  await expect(title).toHaveText("Well connected,In every direction");
  await expect(title.locator(".vh-title-accent")).toHaveCSS("color", "rgb(135, 220, 255)");
  const headings = await page.locator("h1,h2,h3,h4,.vh-partner-open").allTextContents();
  expect(headings.filter(text => text.includes("."))).toEqual([]);
  for (const width of [320, 360, 390, 768, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const lines = await title.evaluate(el => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
    expect(lines, String(width)).toBeCloseTo(2, 1);
  }
});
