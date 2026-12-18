import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 1366, height: 768 }, reducedMotion: "no-preference" });

async function scrollStep(page: Page, delta: number) {
  await page.mouse.wheel(0, delta);
  await expect(page.locator("html")).toHaveClass(/vh-scrolling/);
  await expect(page.locator("html")).not.toHaveClass(/vh-scrolling/);
}

async function expectTop(page: Page, selector: string) {
  const y = await page.locator(selector).evaluate(el => el.getBoundingClientRect().top);
  expect(Math.abs(y)).toBeLessThan(2);
}

test("desktop wheel snaps to partners and scrolls freely toward the slider", async ({ page }) => {
  await page.goto("/");
  await page.mouse.move(720, 360);
  await page.waitForLoadState("networkidle");
  await page.mouse.wheel(0, 100);
  await expect(page.locator("html")).toHaveClass(/vh-scrolling/);
  for (const delta of [90, 75, 50, 20, 8, 2]) await page.mouse.wheel(0, delta);
  await expect(page.locator("html")).not.toHaveClass(/vh-scrolling/);
  await expectTop(page, ".vh-standard");
  await scrollStep(page, 120);
  await expectTop(page, ".vh-explorer");
  await page.mouse.down();
  await page.mouse.move(830, 340, { steps: 6 });
  await page.mouse.up();
  await expectTop(page, ".vh-explorer");
  await scrollStep(page, 100);
  await expectTop(page, ".vh-partners");
  await expectNativeWheel(page, 100);
  await expectNativeWheel(page, -100);
  // Start a new gesture after the native trackpad momentum window.
  await page.waitForTimeout(220);
  await expectTop(page, ".vh-partners");
  await scrollStep(page, -100);
  await expectTop(page, ".vh-explorer");
  await scrollStep(page, -100);
  await expectTop(page, ".vh-standard");
});

async function expectNativeWheel(page: Page, delta: number) {
  const start = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, delta);
  // Account for subpixel scroll anchoring as the viewport changes size.
  await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - start - delta)).toBeLessThan(5);
  await expect(page.locator("html")).not.toHaveClass(/vh-scrolling/);
}

test("native scrolling through the slider and enquiry form after partners", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  for (const [width, height] of [[1024, 640], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const slider = page.locator(".vh-motion");
    await page.locator(".vh-partners").evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect(page.locator(".vh-partner-open")).toBeInViewport({ ratio: .99 });
    await page.mouse.move(width / 2, height / 2);
    await expectNativeWheel(page, 100);
    await expectNativeWheel(page, 80);
    await page.locator("#interiors").evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await expectNativeWheel(page, 100);
    await expectNativeWheel(page, -100);
    await slider.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const box = (await slider.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(Math.min(height * .75, 720));
    await expect(slider).toBeInViewport({ ratio: .99 });
    await expect(page.locator(".vh-motion-navigation")).toBeInViewport({ ratio: .99 });
    await expectNativeWheel(page, 100);
    await expectNativeWheel(page, -100);
  }
  await page.mouse.move(180, 350);
  const developer = page.locator(".vh-dev");
  for (const [width, height] of [[1280, 720], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await developer.evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * .7, behavior: "instant" }));
    await page.waitForTimeout(220);
    await expectNativeWheel(page, 100);
    await developer.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await expectNativeWheel(page, 100);
    await expectNativeWheel(page, -100);
  }
  await page.locator(".vh-page-top").click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("wheel up, modal, cancellation and reduced motion respect native scrolling", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.locator(".vh-contact").click();
  await expect(page.locator(".vh-contact-modal")).toHaveCSS("opacity", "1");
  // mouse.wheel can return before Chromium dispatches the event. Keep the dialog open through that frame.
  const wheelHandled = page.evaluate(() => new Promise<void>(resolve => {
    window.addEventListener("wheel", () => requestAnimationFrame(() => resolve()), { once: true, capture: true });
  }));
  await page.mouse.wheel(0, 100);
  await wheelHandled;
  await expect(page.locator("html")).not.toHaveClass(/vh-scrolling/);
  await expectTop(page, ".vh-hero");
  await page.keyboard.press("Escape");
  await expect(page.locator(".vh-dialog")).toBeHidden();
  await expectTop(page, ".vh-hero");
  await page.mouse.move(640, 350);
  await scrollStep(page, 100);
  await scrollStep(page, -100);
  await expectTop(page, ".vh-hero");
  await page.mouse.wheel(0, 100);
  await expect(page.locator("html")).toHaveClass(/vh-scrolling/);
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).not.toHaveClass(/vh-scrolling/);
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => window.scrollTo({top: 0, behavior: "instant"}));
  await page.mouse.wheel(0, 100);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60);
  await expect(page.locator("html")).not.toHaveClass(/vh-scrolling/);
});
