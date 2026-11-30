import { test, expect } from "@playwright/test";

for (const colorScheme of ["light", "dark"]) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`gradient hero: ${colorScheme} ${viewport.width}, no JavaScript`, async ({ browser }) => {
      const context = await browser.newContext({ viewport, colorScheme, javaScriptEnabled: false, reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        await page.goto("/index.html");
        await expect(page.getByRole("heading", { name: "Miebaka Joshua", exact: true })).toBeVisible();
        await expect(page.locator(".hero-support")).toHaveText("I build brands, campaigns and visual systems from clear ideas, and make them work in the real world.");
        const geometry = await page.locator(".home-landing--gradient").evaluate(hero => {
          const name = hero.querySelector(".home-landing__name");
          const title = name.querySelector("h1");
          const gradient = hero.querySelector(".home-landing__gradient");
          const statement = hero.querySelector(".hero-support");
          const frame = hero.getBoundingClientRect();
          const text = statement.getBoundingClientRect();
          return {
            height: frame.height,
            titleTop: title.getBoundingClientRect().top - frame.top,
            statementCenter: (text.top + text.height / 2 - frame.top) / frame.height,
            nameBackground: getComputedStyle(name).backgroundColor,
            pageBackground: getComputedStyle(hero).backgroundColor,
            titleColor: getComputedStyle(title).color,
            statementColor: getComputedStyle(statement).color,
            ramp: getComputedStyle(gradient).backgroundImage,
            overflow: document.documentElement.scrollWidth - innerWidth,
            titleOverflow: title.scrollWidth - title.clientWidth
          };
        });
        expect(geometry.height).toBeGreaterThan(viewport.height * .7);
        expect(geometry.titleTop).toBeLessThan(geometry.height * .15);
        expect(geometry.statementCenter).toBeGreaterThan(.35);
        expect(geometry.statementCenter).toBeLessThan(.8);
        expect(geometry.nameBackground).not.toBe(geometry.pageBackground);
        expect(geometry.nameBackground).not.toBe(geometry.titleColor);
        expect(geometry.pageBackground).not.toBe(geometry.statementColor);
        expect(geometry.ramp).toContain("linear-gradient");
        expect(geometry.overflow).toBeLessThanOrEqual(1);
        expect(geometry.titleOverflow).toBeLessThanOrEqual(1);
        await expect(page.getByRole("link", { name: "View selected work" })).toHaveAttribute("href", "#selected-work");
      } finally { await context.close(); }
    });
  }
}

test("reduced motion disables editorial scroll entry", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/index.html");
  await expect(page.locator(".home-profile__portrait")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".home-profile__portrait")).toHaveCSS("opacity", "1");
});
