import { test, expect } from "@playwright/test";

test("touch swipes scroll the page and pan the map horizontally", async ({ browser }) => {
  for (const [width, height] of [[390,844], [844,390], [820,1180]]) {
    const tab = await browser.newPage({ viewport:{width,height}, hasTouch:true, isMobile:true, reducedMotion:"reduce" });
    await tab.goto("/");
    await tab.locator(".vh-map").evaluate(el=>el.scrollIntoView({behavior:"instant"}));
    await expect(tab.locator(".vh-marker")).toHaveCount(10);
    const session = await tab.context().newCDPSession(tab);
    const swipe = async (dx: number,dy: number) => {
      for (let n=0; n<=10; n++) {
        await session.send("Input.dispatchTouchEvent", {
          type: n ? "touchMove" : "touchStart",
          touchPoints: [{ x: width*.7+dx*n/10, y: height*.52+dy*n/10 }]
        });
        await tab.waitForTimeout(24);
      }
      await session.send("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
    };
    const world = tab.locator(".vh-world");
    const original = await world.getAttribute("style");
    await swipe(-118,0);
    expect(await world.getAttribute("style")).not.toBe(original);
    const top = await tab.evaluate(()=>scrollY);
    await swipe(0,-138);
    await expect.poll(()=>tab.evaluate(()=>scrollY)).toBeGreaterThan(top+50);
    await tab.close();
  }
});

test("pin selection follows the visible area", async ({ page }) => {
  await page.goto("/#location");
  await expect(page.locator(".vh-marker")).toHaveCount(10);
  await page.locator(".vh-marker").nth(8).click();
  await expect(page.locator(".vh-arrival h3")).toHaveText("Dubai International Airport");
  await page.evaluate(()=>scrollBy({top:innerHeight*.4,behavior:"instant"}));
  await expect(page.locator(".vh-arrival")).toBeInViewport({ratio:.99});
  await expect(page.locator(".vh-playback")).toHaveAttribute("aria-label","Play animation");
});

test("hero entrance, roof and section typography across screen sizes", async ({page}) => {
  await page.goto("/");
  await page.evaluate(()=>document.fonts.ready);
  for (const [width,height] of [[320,568],[360,640],[390,844],[412,915],[568,320],[667,375],[844,390],[932,430],[650,850],[720,720],[768,1024],[820,1180],[900,901],[901,900],[1001,680],[1024,768],[1100,700],[1200,800],[1280,720],[1366,768],[1440,900],[1500,960],[1806,800],[1908,898],[1920,860],[1920,1080],[2560,1080],[2560,1440],[3440,1440],[1024,510],[1280,600],[1920,720],[3840,1080]]) {
    await page.setViewportSize({width,height});
    const result = await page.evaluate(() => {
      const rect = (selector:string) => document.querySelector(selector)!.getBoundingClientRect();
      const headline = rect(".vh-message h1");
      const actions = rect(".vh-actions");
      const word = rect(".vh-title");
      const photo = rect(".vh-photo img");
      const scenery = document.querySelector(".vh-photo")!;
      const proportions = Math.abs(photo.width - photo.height * 2000 / 1082) < 1 &&
        ["::before", "::after"].every(side => {
          const style = getComputedStyle(scenery, side);
          if (style.content === "none") return innerWidth <= photo.width + 1;
          // Browsers may omit the default auto height in computed styles.
          const [width, height = "auto"] = style.backgroundSize.split(" ");
          return width.endsWith("%") && height === "auto";
        });
      const roof = photo.top + .052 * photo.height;
      // The entrance meets the pavement at y=890 in the 2000x1082 photo.
      const entrance = photo.top + (890 / 1082) * photo.height;
      const formTitleSize = innerWidth >= 740 ? 35 : innerWidth > 565 ? 32 : Math.max(23, Math.min(30, innerWidth * .068));
      const rows = [...document.querySelectorAll(".vh-stops button")];
      return {
        overflow: document.body.scrollWidth > innerWidth,
        proportions,
        hero: rect(".vh-header").bottom < word.top && word.top < roof && word.bottom > roof &&
          entrance < headline.top && actions.top >= headline.bottom && actions.bottom <= innerHeight + 1 &&
          rect(".vh-stats").bottom <= headline.top,
        stops: rows.every(b=>b.scrollWidth<=b.clientWidth+1 && b.scrollHeight<=b.clientHeight+1),
        titles: [...document.querySelectorAll("main h2")].every(el => {
          const expected = el.id === "vh-enquiry-title" ? formTitleSize :
            el.id === "vh-interiors-title" ? Math.min(40, innerWidth * .09) : 40;
          return Math.abs(parseFloat(getComputedStyle(el).fontSize) - expected) < .01;
        })
      };
    });
    expect(result, width+"x"+height).toEqual({overflow:false, proportions:true, hero:true, stops:true, titles:true});
  }
});
