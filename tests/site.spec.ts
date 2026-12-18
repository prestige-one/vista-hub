import { test, expect, type Page } from "@playwright/test";
import destinations from "../lib/destinations.json";

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const issues: string[] = [];
  errors.set(page, issues);
  page.on("pageerror", e => issues.push(e.message));
  page.on("console", msg => { if (msg.type() === "error" && !msg.text().includes("502")) issues.push(msg.text()); });
  page.on("response", res => {
    if (res.status() >= 400 && !res.url().endsWith("/api/lead")) issues.push(res.url());
  });
  await page.goto("/?utm_source=qa");
  await page.evaluate(() => document.fonts.ready);
});
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]));

async function visit(page: Page, selector: string) {
  await page.locator(selector).evaluate(el => el.scrollIntoView({ behavior: "instant", block: "start" }));
}

test("static hero, dialogs and navigation", async ({page}) => {
  expect(await page.evaluate(() => performance.getEntriesByType("resource").some(r => /map\.webp|meeting\.webp|lounge\.webp|mini-golf\.webp/.test(r.name)))).toBe(false);
  await expect(page.locator(".vh-scene img")).toHaveJSProperty("naturalWidth", 2000);
  await page.locator(".vh-contact").click();
  await expect(page.locator("dialog a")).toHaveAttribute("href", "tel:80077378443");
  await page.keyboard.press("Escape");
  await expect(page.locator(".vh-contact")).toBeFocused();
  await page.locator(".vh-nav button").click();
  await page.locator("dialog a").click();
  await expect(page.locator("#enquiry")).toBeInViewport();
  await page.locator(".vh-partner-open").click();
  await expect(page.locator("dialog")).toContainText("Drake & Scull International");
  await page.locator(".vh-close").click();
  await page.setViewportSize({width:390,height:844});
  await page.locator(".vh-menu").click();
  await page.locator(".vh-mobile-nav a").last().click();
  await expect(page.locator("#amenities")).toBeInViewport();
  await expect(page.locator("dialog")).toBeHidden();
  await expect(page.locator('a[href^="#vh-"]')).toHaveCount(0);
  const missing = await page.locator('a[href^="#"]').evaluateAll(links => links.filter(el => !document.getElementById(el.getAttribute("href")!.slice(1))).length);
  expect(missing).toBe(0);
});

test("header contact captures leads independently of the page form", async ({page}) => {
  const leads: unknown[] = [];
  await page.route("**/api/lead", route => {
    leads.push(route.request().postDataJSON());
    return route.fulfill({json: {success: true}});
  });
  await page.setViewportSize({width:390,height:844});
  await page.locator(".vh-contact").click();
  const modal = page.getByRole("dialog", {name:"Express your interest", exact:true});
  await expect(modal).toBeInViewport();
  expect(await modal.evaluate(el => getComputedStyle(el, "::backdrop").backdropFilter)).toContain("blur(");
  await modal.locator(".vh-submit").click();
  await expect(modal.getByLabel("Full name")).toBeFocused();
  await modal.getByLabel("Full name").fill("Vista QA");
  await modal.getByLabel("Email address").fill("modal@example.test");
  await modal.locator(".vh-dial").click();
  await modal.getByRole("combobox", {name:"Search country or dial code"}).fill("Sri Lanka");
  await page.getByRole("option", {name:/Sri Lanka/}).click();
  await expect(modal.locator(".vh-dial")).toContainText("+94");
  await modal.getByLabel("Phone number").fill("0712345678");
  await modal.getByLabel("I'm interested in").selectOption("Retail space");
  const role = modal.getByLabel("I am a");
  await expect(role.locator("option")).toHaveText(["Business owner", "Investor", "Broker"]);
  await role.selectOption("Investor");
  await modal.locator(".vh-submit").click();
  await expect(modal.getByRole("status")).toContainText("Thank you");
  expect(leads).toEqual([{
    name:"Vista QA", email:"modal@example.test", phone_country:"LK", phone_dial_code:"+94",
    phone:"0712345678", interest:"Retail space", role:"Investor"
  }]);
  await modal.getByRole("button", {name:"Close", exact:true}).click();
  await expect(page.locator(".vh-contact")).toBeFocused();
  await expect(page.locator("#enquiry .vh-dial")).toContainText("+971");
  await expect(page.locator("#enquiry .vh-submit")).toBeEnabled();
});

test("mobile menu opens below the header and closes on navigation or dismissal", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  const trigger = page.getByRole("button", {name:"Menu", exact:true});
  const nav = page.locator(".vh-mobile-nav");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(nav).toBeVisible();
  await expect(page.locator(".vh-dialog")).toBeHidden();
  const header = (await page.locator(".vh-header").boundingBox())!;
  const menu = (await nav.boundingBox())!;
  expect(menu.y - header.y - header.height).toBeCloseTo(7);
  expect(menu.x + menu.width).toBeCloseTo(header.x + header.width);
  await page.keyboard.press("Tab");
  await expect(nav.getByText("Location")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(nav).toBeHidden();
  await trigger.click();
  await page.mouse.click(15, 400);
  await expect(nav).toBeHidden();
  for (const name of ["Offices", "Contact"]) {
    await trigger.click();
    await nav.getByText(name).click();
    await expect(nav).toBeHidden();
    await expect(page.locator(".vh-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await trigger.click();
  await page.setViewportSize({width: 1280, height: 720});
  await expect(page.locator(".vh-menu")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".vh-nav")).toBeVisible();
});

test("accordion keyboard, gallery sync and all ten amenities", async ({page}) => {
  await visit(page,".vh-standard");
  await page.waitForFunction(() => !!document.querySelector<HTMLElement>(".vh-standard")?.style.getPropertyValue("--vh-copy-height"));
  const items = page.locator(".vh-feature button");
  await items.nth(1).click();
  await expect(items.nth(1)).toHaveAttribute("aria-expanded","true");
  await expect(page.locator('.vh-standard img[aria-hidden="false"]')).toHaveAttribute("src","/standard/lounge.webp");
  await page.keyboard.press("ArrowDown");
  await expect(items.nth(2)).toBeFocused();
  await expect(page.locator('.vh-standard img[aria-hidden="false"]')).toHaveAttribute("src","/standard/executive-office.webp");
  await visit(page,".vh-amenities");
  await page.waitForFunction(()=> document.querySelector<HTMLElement>(".vh-motion-progress span")?.style.width);
  const names = new Set();
  for (let i=0; i<10; i++) {
    const current = await page.locator(".vh-motion-title h3").innerText();
    names.add(current);
    await page.getByLabel("Next amenity").click();
    await expect(page.locator(".vh-motion-title h3")).not.toHaveText(current);
    await expect(page.locator(".vh-motion-frame")).toHaveCount(1);
  }
  expect(names.size).toBe(10);
  await expect(page.locator(".vh-motion-title h3")).toHaveText("Mini-Golf");
});

for (const [width,height] of [[390,844],[820,1180],[1366,768],[2560,1440]]) {
  test("all routes, endpoint cards and map controls " + width, async ({page}) => {
    await page.setViewportSize({width,height});
    await visit(page,".vh-map");
    await expect(page.locator(".vh-marker")).toHaveCount(10);
    const map = page.locator(".vh-map");
    const bounds = (await map.boundingBox())!;
    if (width >= 768) expect(bounds.height).toBe(width <= 1000 ? height : Math.min(height,1080));
    await page.locator(".vh-marker").first().hover();
    await expect(map).not.toHaveClass(/vh-arrived/);
    await expect(page.locator(".vh-stops")).not.toContainText(/\bkm\b/i);
    for (const [i,d] of destinations.entries()) {
      await page.locator(".vh-stops button").nth(i).click();
      await expect(map).toHaveClass(/vh-arrived/);
      await expect(page.locator(".vh-arrival h3")).toHaveText(d.name);
      await expect(page.locator(".vh-stops strong").nth(i)).toHaveText(d.minutes + " min");
      await expect(page.locator(".vh-marker").nth(i)).toHaveAttribute("aria-label", d.name + ", " + d.minutes + " min");
      await expect(page.locator(".vh-numbers")).toHaveText(d.minutes + " min");
      await expect(page.locator(".vh-arrival")).toBeInViewport({ratio:0.98});
    }
    await page.locator(".vh-tilt").click();
    await expect(page.locator(".vh-tilt")).toHaveText("3D");
    await page.locator(".vh-overview").click();
    await expect(map).not.toHaveClass(/vh-arrived/);
    const world = page.locator(".vh-world");
    const initial = await world.getAttribute("style");
    await page.mouse.move(width*.75, bounds.height*.7);
    await page.mouse.down();
    await page.mouse.move(width*.6, bounds.height*.72, {steps:10});
    await page.mouse.up();
    expect(await world.getAttribute("style")).not.toBe(initial);
  });
}

test("autoplay and manually selected routes continue in sequence", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await visit(page,".vh-map");
  await expect(page.locator(".vh-marker")).toHaveCount(10);
  await page.locator(".vh-stops button").nth(2).click();
  await expect(page.locator(".vh-map")).toHaveClass(/vh-arrived/, {timeout:6000});
  await expect(page.locator(".vh-stops button").nth(3)).toHaveAttribute("aria-pressed","true",{timeout:6500});
  await page.locator(".vh-playback").click();
  await expect(page.locator(".vh-playback")).toHaveAttribute("aria-label","Play animation");
  await visit(page,".vh-standard");
  await expect(page.locator(".vh-feature button").nth(1)).toHaveAttribute("aria-expanded","true",{timeout:9000});
  await visit(page,".vh-amenities");
  await expect(page.locator(".vh-motion-title h3")).toHaveText("Prestige Fitness",{timeout:8000});
});

test("validation, dial code, error recovery and successful lead", async ({page,request}) => {
  const invalid = await request.post("/api/lead", {data:{name:"QA"}});
  expect(invalid.status()).toBe(400);
  await visit(page,".vh-form");
  await page.locator('[name="name"]').fill("Vista QA");
  await page.locator('[name="email"]').fill("failure@example.test");
  await page.locator(".vh-dial").click();
  await page.getByRole("combobox", { name: "Search country or dial code" }).fill("Sri Lanka");
  await page.getByRole("option", { name: /Sri Lanka/ }).click();
  await expect(page.locator(".vh-dial span")).toHaveText("+94");
  await page.locator("#vh-phone").fill("abcdefgh");
  await page.locator(".vh-submit").click();
  await expect(page.locator("#vh-phone")).toBeFocused();
  await page.locator("#vh-phone").fill("0712345678");
  await page.locator('[name="interest"]').selectOption("Retail space");
  const role = page.locator("#enquiry").getByLabel("I am a");
  await expect(role.locator("option")).toHaveText(["Business owner", "Investor", "Broker"]);
  await role.selectOption("Broker");
  await page.locator(".vh-submit").click();
  await expect(page.locator(".vh-form-status")).toContainText("could not send");
  await page.locator('[name="email"]').fill("qa@example.test");
  await page.locator(".vh-submit").click();
  await expect(page.locator(".vh-form-status")).toContainText("Thank you");
  await expect(page.locator(".vh-submit")).toBeDisabled();
  const result = await request.get("http://127.0.0.1:3377/");
  expect(await result.json()).toMatchObject({
    project_interest:"Vista Hub", email:"qa@example.test", phone:"+94712345678", interest:"Retail space",
    role:"Broker", source:"http://127.0.0.1:3376/?utm_source=qa"
  });
});

test("Al Barari autoplay retains street detail and route coordinates", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await visit(page, ".vh-map");
  const map = page.locator(".vh-map");
  await expect(map).toHaveClass(/vh-arrived/, { timeout: 10000 });
  await page.locator(".vh-playback").click();
  await expect(page.locator(".vh-arrival h3")).toHaveText("Al Barari");
  await expect(page.locator(".vh-world")).toHaveCSS("transform-style", "preserve-3d");
  const detail = page.locator(".vh-detail");
  await detail.evaluate(async (image: HTMLImageElement) => image.decode());
  const layer = await detail.evaluate((image: HTMLImageElement) => {
    const scale = new DOMMatrix(getComputedStyle(image).transform).a;
    return [image.naturalWidth, image.offsetWidth, image.offsetWidth * scale];
  });
  expect(layer).toEqual([2560, 2560, 640]);
  const route = await page.locator(".vh-paths").evaluate((svg: SVGSVGElement) => {
    const view = svg.viewBox.baseVal;
    const transform = new DOMMatrix(getComputedStyle(svg).transform);
    return {
      density: svg.width.baseVal.value / view.width,
      aligned: transform.e === view.x && transform.f === view.y &&
        transform.a * svg.width.baseVal.value === view.width &&
        transform.d * svg.height.baseVal.value === view.height
    };
  });
  expect(route).toEqual({ density: 4, aligned: true });
});
