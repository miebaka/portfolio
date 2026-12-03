import { test, expect } from "@playwright/test";
import sharp from "sharp";

function luminance(rgb) {
  return rgb.slice(0, 3).map(value => {
    const c = value / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  }).reduce((sum, channel, i) => sum + channel * [.2126, .7152, .0722][i], 0);
}

async function verifyPaint(page, title, colorScheme, testInfo) {
  const png = await page.screenshot({ animations: "disabled", scale: "css" });
  await testInfo.attach("opening-frame", { body: png, contentType: "image/png" });
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const pixel = (x, y) => Array.from(data.subarray((y * info.width + x) * info.channels, (y * info.width + x) * info.channels + 3));
  const side = y => luminance(pixel(2, y));
  const direction = colorScheme === "light" ? 1 : -1;
  expect(direction * (side(info.height - 1) - side(0))).toBeGreaterThan(.65);
  let previous = side(0);
  for (let y = 8; y < info.height; y += 8) {
    const value = side(y);
    expect(direction * (value - previous)).toBeGreaterThan(-.035);
    previous = value;
  }
  let contrasting = 0, sampled = 0;
  for (let y = Math.max(0, Math.ceil(title.y)); y < Math.min(info.height, title.y + title.height); y += 2) {
    const background = side(y);
    for (let x = Math.max(0, Math.ceil(title.x)); x < Math.min(info.width, title.x + title.width); x += 2) {
      const foreground = luminance(pixel(x, y));
      const contrast = (Math.max(background, foreground) + .05) / (Math.min(background, foreground) + .05);
      if (contrast >= 7 && direction * (foreground - background) > 0) contrasting++;
      sampled++;
    }
  }
  // Computed visibility alone cannot catch a name painted the same color as
  // its background, or hidden by another element.
  expect(contrasting / sampled).toBeGreaterThan(.015);
}

for (const colorScheme of ["light", "dark"]) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    for (const javaScriptEnabled of [true, false]) {
      test(`full-viewport hero: ${colorScheme} ${viewport.width}, JS ${javaScriptEnabled}`, async ({ browser }, testInfo) => {
        const context = await browser.newContext({ viewport, colorScheme, javaScriptEnabled, reducedMotion: "reduce" });
        try {
          const page = await context.newPage();
          await page.goto("/index.html");
          if (javaScriptEnabled) await expect(page.locator("header.site-nav")).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          if (javaScriptEnabled) await expect(page.locator(".page-loader")).not.toBeVisible();
          await expect(page.getByRole("heading", { name: "Miebaka Joshua", exact: true })).toBeVisible();
          await expect(page.locator(".hero-support")).toHaveText("I help teams decide what their brand should say, give it a distinctive visual language, and carry that language through campaigns, print and everyday use.");
          const geometry = await page.locator(".home-landing--gradient").evaluate(hero => {
            const rect = selector => document.querySelector(selector).getBoundingClientRect();
            const nav = document.querySelector('header[data-mount="nav"]');
            const frame = hero.getBoundingClientRect();
            const title = rect(".home-landing h1");
            const statement = rect(".hero-support");
            const cue = rect(".scroll-cue");
            const navBounds = nav.getBoundingClientRect();
            const titleNode = hero.querySelector("h1");
            const arrow = hero.querySelector(".scroll-cue span:last-child");
            const gradient = hero.querySelector(".home-landing__gradient");
            return {
              left: frame.left,
              right: frame.right,
              bottom: frame.bottom,
              top: frame.top,
              navTop: navBounds.top,
              gaps: [title.top - navBounds.bottom, statement.top - title.bottom, cue.top - statement.bottom, frame.bottom - cue.bottom],
              navColor: getComputedStyle(nav).color,
              pageInk: getComputedStyle(document.body).color,
              navBackground: getComputedStyle(nav).backgroundColor,
              titleRect: { x: title.x, y: title.y, width: title.width, height: title.height },
              ramp: getComputedStyle(hero.querySelector(".home-landing__inner")).backgroundImage,
              upperRamp: getComputedStyle(hero.querySelector(".home-landing__upper")).backgroundImage,
              lowerRamp: getComputedStyle(hero.querySelector(".home-landing__meta")).backgroundImage,
              titleColor: getComputedStyle(titleNode).color,
              titleTypography: [titleNode, ...titleNode.querySelectorAll("span")].map(el => {
                const style = getComputedStyle(el);
                return [style.fontFamily, style.fontSize, style.fontWeight, style.fontStyle, style.letterSpacing, style.lineHeight];
              }),
              fittedCoverage: (() => {
                const range = document.createRange();
                range.selectNodeContents(titleNode);
                return range.getBoundingClientRect().width / titleNode.clientWidth;
              })(),
              statementColor: getComputedStyle(hero.querySelector(".hero-support")).color,
              cueColor: getComputedStyle(hero.querySelector(".scroll-cue")).color,
              cueBackground: getComputedStyle(hero.querySelector(".scroll-cue")).backgroundColor,
              arrowRadius: getComputedStyle(arrow).borderTopLeftRadius,
              arrowBorder: getComputedStyle(arrow).borderTopWidth,
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              titleOverflow: titleNode.scrollWidth - titleNode.clientWidth
            };
          });
          expect(Math.abs(geometry.left)).toBeLessThanOrEqual(1);
          expect(Math.abs(geometry.right - viewport.width)).toBeLessThanOrEqual(1);
          expect(Math.abs(geometry.navTop)).toBeLessThanOrEqual(1);
          if (javaScriptEnabled) expect(Math.abs(geometry.bottom - viewport.height)).toBeLessThanOrEqual(2);
          else expect(geometry.bottom).toBeGreaterThanOrEqual(viewport.height - 2);
          expect(Math.max(...geometry.gaps) - Math.min(...geometry.gaps)).toBeLessThanOrEqual(2);
          expect(geometry.gaps.every(gap => gap > 0)).toBe(true);
          expect(geometry.navColor).not.toBe("");
          expect(geometry.navColor).not.toBe(geometry.pageInk);
          expect(geometry.upperRamp).toBe("none");
          expect(geometry.lowerRamp).toBe("none");
          expect(geometry.statementColor).toBe(geometry.pageInk);
          expect(geometry.cueColor).toBe(geometry.pageInk);
          expect(geometry.ramp).toContain("linear-gradient");
          expect(geometry.cueBackground).toBe("rgba(0, 0, 0, 0)");
          expect(geometry.arrowRadius).toBe("50%");
          expect(geometry.arrowBorder).toBe("1px");
          expect(geometry.overflow).toBeLessThanOrEqual(1);
          expect(geometry.titleOverflow).toBeLessThanOrEqual(1);
          expect(geometry.titleTypography).toHaveLength(3);
          expect(geometry.titleTypography[1]).toEqual(geometry.titleTypography[0]);
          expect(geometry.titleTypography[2]).toEqual(geometry.titleTypography[0]);
          expect(geometry.titleTypography[0][2]).toBe("600");
          if (javaScriptEnabled) expect(geometry.fittedCoverage).toBeGreaterThan(.95);
          await expect(page.getByRole("link", { name: "View selected work" })).toHaveAttribute("href", "#selected-work");
          if (javaScriptEnabled) await verifyPaint(page, geometry.titleRect, colorScheme, testInfo);
        } finally { await context.close(); }
      });
    }
  }
}

test("reduced motion disables editorial scroll entry", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/index.html");
  await expect(page.locator(".home-profile__portrait")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".home-profile__portrait")).toHaveCSS("opacity", "1");
});

test("hero ambient pass is independent of cursor and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/index.html");
  const hero = page.locator(".home-landing--gradient");
  const gradient = hero.locator(".home-landing__gradient");
  await expect(page.locator(".page-loader")).not.toBeVisible();
  await expect(hero.locator(".home-landing__pointer-field")).toHaveCount(0);
  await expect.poll(() => gradient.evaluate(el => getComputedStyle(el, "::after").animationName)).toBe("hero-atmosphere-pass");
  await page.mouse.move(160, 240);
  await expect(hero).not.toHaveAttribute("data-pointer-active", "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => gradient.evaluate(el => getComputedStyle(el, "::after").animationName)).toBe("none");
});
test("statement remains readable at desktop and ordinary mobile widths", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/index.html");
    await page.evaluate(() => document.fonts.ready);
    const lines = await page.locator(".hero-support").evaluate(el => {
      const range = document.createRange(); range.selectNodeContents(el);
      return new Set([...range.getClientRects()].map(r => Math.round(r.top))).size;
    });
    expect(lines).toBeGreaterThan(0);
    expect(lines).toBeLessThanOrEqual(4);
  }
});

for (const colorScheme of ["light", "dark"]) {
  test(`signature uses its theme-specific coral interaction ink: ${colorScheme}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1200, height: 900 }, colorScheme, reducedMotion: "no-preference" });
    try {
      const page = await context.newPage();
      await page.goto("/index.html");
      const signature = page.locator(".site-footer__signature");
      await signature.scrollIntoViewIfNeeded();
      const colors = await signature.evaluate((el, colorScheme) => {
        const css = getComputedStyle(el);
        return [css.getPropertyValue("--footer-signature-active").trim(), css.getPropertyValue(colorScheme === "light" ? "--ref-coral-30" : "--ref-coral-75").trim(), css.getPropertyValue("--comp-footer-signature").trim()];
      }, colorScheme);
      expect(colors[0]).toBe(colors[1]);
      expect(colors[0]).not.toBe(colors[2]);
      await expect(signature.locator("canvas")).toBeVisible();
    } finally { await context.close(); }
  });
}


test("landing gradient carries a reduced-motion-safe internal wave", async ({ page }) => {
  await page.goto("/index.html");
  const wave = page.locator(".home-landing__gradient");
  await expect.poll(() => wave.evaluate(el => getComputedStyle(el, "::before").animationName)).toBe("hero-wave-drift");
  await expect(wave).toHaveCSS("position", "relative");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => wave.evaluate(el => getComputedStyle(el, "::before").animationName)).toBe("none");
});
