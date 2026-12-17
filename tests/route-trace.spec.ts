import { test, expect } from "@playwright/test";
import roads from "../motion/roads.json";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "no-preference" });

test("mobile routes draw one continuous line and restart at Vista Hub on a new selection", async ({page}) => {
  await page.goto("/#vh-location");
  const map = page.locator(".vh-map");
  await map.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect(map).toHaveAttribute("data-vh-ready", "true");
  const path = map.locator("#vh-road");
  for (const index of [0, 6]) {
    const result = await map.evaluate(async (el, { index, fullPath }) => {
      const road = el.querySelector<SVGPathElement>("#vh-road")!;
      const reference = road.cloneNode(false) as SVGPathElement;
      reference.setAttribute("d", fullPath);
      const length = reference.getTotalLength();
      document.querySelectorAll<HTMLButtonElement>(".vh-stops button")[index].click();
      const initial = road.getTotalLength();
      const lengths = [];
      let error = 0;
      while (true) {
        await new Promise(requestAnimationFrame);
        const current = road.getTotalLength();
        if (current <= 0) continue;
        lengths.push(current);
        for (const distance of [0, current / 2, current]) {
          const a = reference.getPointAtLength(distance);
          const b = road.getPointAtLength(distance);
          error = Math.max(error, Math.hypot(a.x - b.x, a.y - b.y));
        }
        if (current >= length * .45) break;
      }
      return { initial, lengths, length, error, dash: getComputedStyle(road).strokeDasharray };
    }, { index, fullPath: roads[index] });
    expect(result.initial).toBe(0);
    expect(result.dash).toBe("none");
    expect(result.lengths.length).toBeGreaterThan(2);
    expect(result.lengths).toEqual([...result.lengths].sort((a, b) => a - b));
    expect(result.lengths.at(-1)).toBeLessThan(result.length);
    expect(result.error).toBeLessThan(.05);
  }
  await expect(path).toHaveAttribute("d", roads[6]);
  await expect(map).toHaveClass(/vh-arrived/);
  await expect(map.locator(".vh-arrival h3")).toHaveText("Downtown Dubai");
});

test("tapping a map pin shows its card and continues to the next destination", async ({page}) => {
  await page.goto("/#vh-location");
  const map = page.locator(".vh-map");
  await map.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await expect(map).toHaveAttribute("data-vh-ready", "true");
  await map.getByRole("button", {name: /^Dubai International Airport,/}).tap();
  const title = map.locator(".vh-arrival h3");
  await expect(title).toHaveText("Dubai International Airport");
  await expect(map).toHaveClass(/vh-arrived/);
  await expect(page.locator(".vh-playback")).toHaveAttribute("aria-label", "Pause animation");
  await expect(title).toHaveText("Palm Jumeirah", {timeout: 6500});
  await expect(map).toHaveClass(/vh-arrived/);
});
