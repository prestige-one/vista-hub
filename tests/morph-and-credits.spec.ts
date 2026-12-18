import { test, expect, type Page } from "@playwright/test";

async function openGallery(page: Page) {
  await page.goto("/#amenities");
  const gallery = page.locator(".vh-motion");
  await gallery.evaluate(node => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(gallery.locator(".vh-morph-canvas")).toHaveCount(1);
  await gallery.locator(".vh-motion-frame img").evaluate((img: HTMLImageElement) => img.decode());
  await expect(gallery.locator("button")).toHaveCount(2);
  return gallery;
}

test("credits are readable for five visible seconds, then reopen on demand", async ({page}) => {
  await page.setViewportSize({width:390, height:844});
  await page.goto("/#location");
  const credits = page.locator(".vh-credits");
  await page.locator(".vh-map").evaluate(el=>el.scrollIntoView({behavior:"instant"}));
  await expect(page.locator(".vh-marker")).toHaveCount(10);
  const attribution = credits.getByText("© OpenStreetMap contributors");
  await expect(attribution).toHaveCSS("font-size", "12px");
  await expect(attribution).toBeInViewport();
  await page.waitForTimeout(4000);
  await expect(attribution).toBeVisible();
  await expect(attribution).toBeHidden({timeout:2500});
  const toggle = credits.locator("summary");
  await toggle.click();
  await page.mouse.move(0,0);
  await toggle.evaluate(el => el.blur());
  await page.waitForTimeout(5200);
  await expect(attribution).toBeVisible();
  await toggle.focus();
  await page.keyboard.press("Escape");
  await expect(attribution).toBeHidden();
});

test("touch navigation, wraparound, keyboard and reduced motion", async ({page}) => {
  await page.setViewportSize({width:390, height:844});
  const gallery = await openGallery(page);
  const heading = gallery.locator("h3");
  await gallery.getByLabel("Prev amenity").click();
  await expect(heading).toHaveText("Open-Air Fitness Deck");
  await gallery.press("ArrowRight");
  await expect(heading).toHaveText("Mini-Golf");
  const gesture = {pointerType:"touch",pointerId:7,isPrimary:true,clientY:190};
  await gallery.dispatchEvent("pointerdown",{...gesture,clientX:280});
  await gallery.dispatchEvent("pointerup",{...gesture,clientX:100});
  await expect(heading).toHaveText("Prestige Fitness");
  await expect(gallery.locator("canvas")).toBeHidden();
  await expect(gallery.locator("img")).toHaveCount(1);
});

test("stationary pointer clicks work during manual transitions and autoplay", async ({ page }) => {
  const gallery = await openGallery(page);
  const frame = gallery.locator(".vh-motion-frame");
  const heading = gallery.locator("h3");
  const pointAt = async (label: string) => {
    const box = (await gallery.getByLabel(label).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  };
  // Raw down/up events keep the pointer still and do not wait for an enabled button.
  const click = async () => {
    await page.mouse.down();
    await page.mouse.up();
  };
  await pointAt("Next amenity");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await click();
  await expect(heading).toHaveText("Prestige Fitness");
  await click();
  await expect(frame).toHaveAttribute("data-vh-slide", "wellness-area");
  await pointAt("Prev amenity");
  await click();
  await expect(frame).toHaveAttribute("data-vh-slide", "prestige-fitness");
  await expect(heading).toHaveText("Wellness Area", { timeout: 6500 });
  await click();
  await expect(heading).toHaveText("Prestige Fitness", { timeout: 3000 });
  await expect(frame).toHaveAttribute("data-vh-slide", "prestige-fitness");
  await expect(gallery.locator("img")).toHaveCount(1);
});

test("without WebGL the gallery fades, cleans up and keeps the controls usable", async ({page}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, type:string, ...rest: unknown[]) {
        return type.startsWith("webgl") ? null : Reflect.apply(original,this,[type,...rest]);
      }
    });
  });
  const gallery = await openGallery(page);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await gallery.getByLabel("Next amenity").click();
  await expect(gallery.locator("img")).toHaveCount(2);
  await expect(gallery.locator(".vh-motion-frame")).toHaveAttribute("data-vh-slide","prestige-fitness");
  await expect(gallery.locator("img")).toHaveCount(1);
  await gallery.getByLabel("Prev amenity").click();
  await expect(gallery.locator(".vh-motion-frame")).toHaveAttribute("data-vh-slide","mini-golf");
});
