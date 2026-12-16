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
  await expect(page.locator(".vh-facade-roof").first()).toHaveCSS("animation-name", "none");
  await expect(phrase).toHaveCSS("opacity", "1");
  await expect(phrase.locator(".vh-text-shimmer")).toHaveCSS("animation-name", "none");
  await expect(phrase).toHaveCSS("color", "rgb(32, 72, 164)");
  await expect(page.locator(".vh-standard h2 .vh-title-accent")).toHaveCSS("color", "rgb(32, 72, 164)");
  await expect(page.locator(".vh-amenities-heading h2 .vh-title-accent")).toHaveCSS("color", "rgb(131, 213, 255)");
});

test("mobile facades loop in view and stop animating offscreen", async ({page}) => {
  await page.setViewportSize({width: 390, height: 664});
  await page.emulateMedia({reducedMotion: "no-preference"});
  await page.goto("/");
  const drawings = page.locator(".vh-facade");
  await expect(drawings.first()).toHaveAttribute("data-vh-draw", "");
  const reveal = () => drawings.first().evaluate(el => el.scrollIntoView({block: "center", behavior: "instant"}));
  await reveal();
  await expect(page.locator('.vh-facade[data-vh-draw="active"]')).toHaveCount(2);
  const state = await drawings.first().evaluate(el => {
    const animations = el.getAnimations({subtree: true}) as CSSAnimation[];
    const roof = animations.find(anim => (anim.effect as KeyframeEffect).target === el.querySelector(".vh-facade-roof"));
    const glass = animations.find(anim => anim.animationName === "vh-draft-glass");
    return { roof: roof?.animationName, cycle: Number(roof?.effect?.getTiming().duration), glassDelay: glass?.effect?.getTiming().delay };
  });
  expect(state.roof).toBe("vh-draft-line");
  expect(state.cycle).toBe(12000);
  expect(state.glassDelay).toBeGreaterThan(2000);
  const glass = drawings.first().locator(".vh-facade-glass");
  await expect(glass).toHaveCSS("opacity", "1", {timeout: state.cycle / 2});
  await expect.poll(() => drawings.evaluateAll(els => els.every(el => {
    const animation = el.querySelector(".vh-facade-roof")!.getAnimations()[0];
    return animation?.effect?.getComputedTiming().currentIteration === 1;
  })), {timeout: state.cycle, intervals: [250]}).toBe(true);
  await expect(glass).toHaveCSS("opacity", "0");
  await expect(glass).toHaveCSS("opacity", "1", {timeout: state.cycle / 2});
  await page.evaluate(() => scrollTo({top: 0, behavior:"instant"}));
  await expect.poll(() => drawings.evaluateAll(els => els.flatMap(el => el.getAnimations({subtree:true})).length)).toBe(0);
  await reveal();
  await expect(page.locator('.vh-facade[data-vh-draw="active"]')).toHaveCount(2);
});
