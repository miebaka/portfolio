import { test, expect } from "@playwright/test";
import sharp from "sharp";

for (const colorScheme of ["light", "dark"]) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    for (const javaScriptEnabled of [true, false]) {
      test(`full-viewport hero: ${colorScheme} ${viewport.width}, JS ${javaScriptEnabled}`, async ({ browser }) => {
        const context = await browser.newContext({ viewport, colorScheme, javaScriptEnabled, reducedMotion: "reduce" });
        try {
          const page = await context.newPage();
          await page.goto("/index.html");
          if (javaScriptEnabled) await expect(page.locator("header.site-nav")).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          await expect(page.getByRole("heading", { name: "Miebaka Joshua", exact: true })).toBeVisible();
          await expect(page.locator(".hero-support")).toHaveText("I build brands, campaigns and visual systems from clear ideas, and make them work in the real world.");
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
            const upper = hero.querySelector(".home-landing__upper");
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
              upperBackground: getComputedStyle(upper).backgroundColor,
              ramp: getComputedStyle(gradient).backgroundImage,
              upperRamp: getComputedStyle(upper).backgroundImage,
              nameSpanColors: [...titleNode.querySelectorAll("span")].map(span => getComputedStyle(span).color),
              upperTop: upper.getBoundingClientRect().top,
              upperBottom: upper.getBoundingClientRect().bottom,
              nameBottom: title.bottom,
              rampTop: gradient.getBoundingClientRect().top,
              rampBottom: gradient.getBoundingClientRect().bottom,
              statementTop: statement.top,
              titleColor: getComputedStyle(titleNode).color,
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
          expect(Math.abs(geometry.bottom - viewport.height)).toBeLessThanOrEqual(2);
          expect(Math.max(...geometry.gaps) - Math.min(...geometry.gaps)).toBeLessThanOrEqual(2);
          expect(geometry.gaps.every(gap => gap > 0)).toBe(true);
          expect(geometry.navColor).toBe(geometry.titleColor);
          expect(geometry.navColor).not.toBe(geometry.pageInk);
          expect(geometry.navBackground).toBe(geometry.upperBackground);
          expect(geometry.statementColor).toBe(geometry.pageInk);
          expect(geometry.cueColor).toBe(geometry.pageInk);
          expect(geometry.ramp).toContain("linear-gradient");
          expect(geometry.upperRamp).toContain("linear-gradient");
          expect(geometry.nameSpanColors).toEqual([geometry.titleColor, geometry.titleColor]);
          expect(geometry.upperBottom).toBeGreaterThanOrEqual(geometry.nameBottom - 1);
          expect(Math.abs(geometry.upperBottom - geometry.rampTop)).toBeLessThanOrEqual(1);
          expect(Math.abs(geometry.rampBottom - geometry.statementTop)).toBeLessThanOrEqual(1);
          expect(geometry.cueBackground).toBe("rgba(0, 0, 0, 0)");
          expect(geometry.arrowRadius).toBe("50%");
          expect(geometry.arrowBorder).toBe("1px");
          expect(geometry.overflow).toBeLessThanOrEqual(1);
          expect(geometry.titleOverflow).toBeLessThanOrEqual(1);
          await expect(page.getByRole("link", { name: "View selected work" })).toHaveAttribute("href", "#selected-work");
          // A DOM visibility check alone misses white-on-white text and paint-order bugs.
          // Compare actual heading pixels against the same background without text.
          const heading = page.locator("#hero-title");
          const visible = await heading.screenshot({ animations: "disabled" });
          const hidden = await heading.screenshot({ animations: "disabled", style: "#hero-title, #hero-title span { color: transparent !important; }" });
          const a = await sharp(visible).removeAlpha().raw().toBuffer({ resolveWithObject: true });
          const b = await sharp(hidden).removeAlpha().raw().toBuffer({ resolveWithObject: true });
          expect(a.info.width).toBe(b.info.width);
          expect(a.info.height).toBe(b.info.height);
          let strongPixels = 0;
          for (let i = 0; i < a.data.length; i += 3) {
            const delta = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]);
            if (delta > 300) strongPixels++;
          }
          expect(strongPixels / (a.info.width * a.info.height)).toBeGreaterThan(.035);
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
