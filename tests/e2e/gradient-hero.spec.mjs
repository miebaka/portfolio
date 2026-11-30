import { test, expect } from "@playwright/test";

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
              upperBackground: getComputedStyle(gradient, "::before").backgroundColor,
              ramp: getComputedStyle(gradient, "::after").backgroundImage,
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
          expect(geometry.cueBackground).toBe("rgba(0, 0, 0, 0)");
          expect(geometry.arrowRadius).toBe("50%");
          expect(geometry.arrowBorder).toBe("1px");
          expect(geometry.overflow).toBeLessThanOrEqual(1);
          expect(geometry.titleOverflow).toBeLessThanOrEqual(1);
          await expect(page.getByRole("link", { name: "View selected work" })).toHaveAttribute("href", "#selected-work");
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
