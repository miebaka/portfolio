import { captureState } from "../helpers/interaction-evidence.mjs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

export const routes = [
  "/index.html", "/work.html", "/experiments.html", "/about.html",
  "/essays.html", "/contact.html", "/process.html", "/accessibility.html", "/privacy.html", "/404.html",
  "/work/rivo.html", "/work/tedx-rsu.html", "/work/chopbox.html", "/work/kiki-joshua-notepad.html", "/work/christian-poster-a-week.html",
  "/essays/designing-for-disability-in-nigeria.html", "/essays/when-the-swoosh-lost-its-soul.html"
];

const settle = async page => {
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    await document.fonts?.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
};

for (const route of routes) {
  test(`${route} has a healthy document contract`, async ({ page }) => {
    const consoleErrors = [];
    const failedLocalResources = [];
    page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
    page.on("requestfailed", request => {
      const url = new URL(request.url());
      if (url.origin === "http://127.0.0.1:4173") failedLocalResources.push(`${request.method()} ${url.pathname}`);
    });
    page.on("response", response => {
      const url = new URL(response.url());
      if (url.origin === "http://127.0.0.1:4173" && response.status() >= 400) {
        failedLocalResources.push(`${response.request().method()} ${url.pathname} (${response.status()})`);
      }
    });
    const response = await page.goto(route);
    await settle(page);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const overflow = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(overflow.scroll, `horizontal overflow on ${route}`).toBeLessThanOrEqual(overflow.client + 1);
    expect(failedLocalResources).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test(`@a11y ${route} has no serious axe violations in both themes`, async ({ page }) => {
    for (const theme of ["light", "dark"]) {
      await page.addInitScript(value => localStorage.setItem("color-theme", value), theme);
      await page.goto(route);
      await settle(page);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations.filter(item => ["serious", "critical"].includes(item.impact)), `${route} ${theme}`).toEqual([]);
    }
  });
}

test("every route fits narrow and large phone viewports", async ({ page }) => {
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of routes) {
      await page.goto(route);
      await settle(page);
      const geometry = await page.evaluate(() => {
        const navigation = document.querySelector('[aria-label="Primary mobile navigation"]');
        const bounds = navigation?.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          navigationLeft: bounds?.left ?? 0,
          navigationRight: bounds?.right ?? innerWidth,
          viewportWidth: innerWidth,
        };
      });
      expect(geometry.overflow, `${route} at ${width}px`).toBeLessThanOrEqual(1);
      expect(geometry.navigationLeft, `${route} mobile navigation left edge at ${width}px`).toBeGreaterThanOrEqual(0);
      expect(geometry.navigationRight, `${route} mobile navigation right edge at ${width}px`).toBeLessThanOrEqual(geometry.viewportWidth);
    }
  }
});

test("critical mobile proof remains readable without JavaScript or motion", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/index.html");
  const criticalProof = [
    ["I help teams turn unclear briefs into distinctive brands, campaigns and visual systems they can use with confidence.", ".home-landing__meta .hero-support"],
    ["Brand Identity & Systems", "#what-i-do .service-fallback li:nth-child(1) :is(h2,h3)"],
    ["Art Direction", "#what-i-do .service-fallback li:nth-child(2) :is(h2,h3)"],
    ["Design Systems & Production", "#what-i-do .service-fallback li:nth-child(5) :is(h2,h3)"],
    ["Hi, I’m Miebaka.", "#about-title"],
  ];
  for (const [text, selector] of criticalProof) {
    const locator = page.locator(selector);
    await expect(locator).toBeVisible();
    await expect(locator).toContainText(text);
    const box = await locator.boundingBox();
    expect(box?.x ?? -1, text).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 999), text).toBeLessThanOrEqual(391);
  }
  await expect(page.locator("#selected-work")).toHaveAttribute("aria-label", "Selected work");
  await expect(page.locator("#selected-title")).toHaveCount(0);
  await context.close();
});

test("desktop display headings respect the editorial line and grid contracts", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const route of routes.filter(route => route !== "/experiments.html")) {
    await page.goto(route);
    await settle(page);
    const geometry = await page.locator("h1").evaluate(element => {
      const style = getComputedStyle(element);
      const bounds = element.getBoundingClientRect();
      const container = element.closest(".container")?.getBoundingClientRect();
      return {
        lines: Math.round(bounds.height / Number.parseFloat(style.lineHeight)),
        left: bounds.left,
        right: bounds.right,
        containerLeft: container?.left ?? 0,
        containerRight: container?.right ?? innerWidth,
        viewportRight: innerWidth,
        overflow: element.scrollWidth > element.clientWidth,
      };
    });
    // The oversized home name intentionally stretches beyond its narrow
    // content grid, but must remain inside the viewport. Other headings stay
    // within their original grid. All headings must avoid text overflow.
    const maxLines = route === "/index.html" || route.startsWith("/essays/") ? 3 : 2;
    const homeWordmark = route === "/index.html";
    expect(geometry.lines, `${route} primary heading line count`).toBeLessThanOrEqual(maxLines);
    expect(geometry.left, `${route} primary heading left edge`).toBeGreaterThanOrEqual(homeWordmark ? -1 : geometry.containerLeft - 1);
    expect(geometry.right, `${route} primary heading right edge`).toBeLessThanOrEqual(homeWordmark ? geometry.viewportRight + 1 : geometry.containerRight + 1);
    expect(geometry.overflow, `${route} primary heading overflow`).toBe(false);
  }
});

test("Home → TEDx → next project preserves the intended journey", async ({ page }) => {
  await page.goto("/index.html");
  await page.getByRole("link", { name: "View TEDx Rivers State University case study" }).locator(".project-folder__tab").click();
  await expect(page).toHaveURL(/work\/tedx-rsu(?:\.html)?$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("TEDx Rivers State University");
  await expect(page.locator(".case-opening__summary, .case-lede, .case-index")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Next project" })).toContainText("Rivo Studio");
});

test("published case studies preserve the editorial reading order", async ({ page }) => {
  for (const slug of ["tedx-rsu", "rivo", "chopbox"]) {
    await page.goto(`/work/${slug}.html`);
    await settle(page);
    const positions = await page.locator(".case").evaluate(caseStudy => {
      const top = selector => caseStudy.querySelector(selector)?.getBoundingClientRect().top + scrollY;
      return [".case-opening", ".case-shot--hero", ".case-facts", "#context", "#results", ".case-next"].map(top);
    });
    expect(positions, `${slug} title, narrative, gallery and next-case order`).toEqual([...positions].sort((a, b) => a - b));
    await expect(page.locator(".case-chapter__media").first()).toBeVisible();
  }
});

test("published case chapters lead with their own decisions rather than boilerplate prompts", async ({ page }) => {
  for (const slug of ["tedx-rsu", "rivo", "chopbox"]) {
    await page.goto("/work/" + slug + ".html");
    const chapters = page.locator(".case-chapter");
    await expect(chapters).toHaveCount(6);
    await expect(chapters.locator(".case-chapter__eyebrow")).toHaveText([
      "The Context", "The Decision", "The System", "What Survived", "First Contact", "The Results"
    ]);
    await expect(chapters.locator("h2.case-chapter__heading")).toHaveCount(6);
    await expect(chapters.locator(".case-chapter__descriptor")).toHaveCount(0);
    await expect(page.locator(".case-index,.case-lede,.case-scroll-index,.case-opening__summary")).toHaveCount(0);
    await page.setViewportSize({width:390,height:844});
    await expect(chapters.first()).toBeVisible();
    await page.setViewportSize({width:1440,height:1000});
  }
});

test("Essays inherits the Selected Work editorial-list interaction", async ({ page }) => {
  await page.goto("/essays.html");
  await settle(page);
  const rows = page.locator(".editorial-index--notes .editorial-index__row");
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toHaveCSS("min-height", /\d+px/);
  const canHover = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
  if (!canHover) return;
  await rows.first().hover();
  await expect(rows.nth(1)).toHaveCSS("opacity", "1");
  await expect(rows.first().locator(".editorial-index__title")).toHaveCSS("font-weight", "400");
  await expect(rows.first().locator(".editorial-index__title")).not.toHaveCSS("transform", "none");
});

test("long-form notes expose contents, progress and a next article", async ({ page }) => {
  await page.goto("/essays/designing-for-disability-in-nigeria.html");
  const contents = page.getByRole("navigation", { name: "On this page" });
  await expect(contents).toBeVisible();
  await expect(contents.getByRole("link")).toHaveCount(4);
  await expect(page.locator(".article-progress")).toBeAttached();
  await expect(page.getByRole("complementary", { name: "Next article" }).getByRole("link")).toHaveAttribute("href", "when-the-swoosh-lost-its-soul.html");
});

test("visible email addresses can be copied without replacing the mail link", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: value => { window.__copiedEmail = value; return Promise.resolve(); } }
    });
  });
  await page.goto("/contact.html");
  const mail = page.locator('a[data-href="email"]').filter({ hasText: "@" });
  await expect(mail).toHaveAttribute("href", /^mailto:/);
  const copy = page.locator(".contact-info .copy-email");
  await copy.click();
  await expect(copy).toContainText("Copied");
  await expect.poll(() => page.evaluate(() => window.__copiedEmail)).toBe("miebakakiki@gmail.com");
});

test("Home keeps the CSS gradient fallback contract", async ({ page }) => {
  await page.goto("/index.html");
  await expect(page.locator(".home-landing")).toBeVisible();
  await expect(page.locator(".home-landing h1")).toContainText("Miebaka");
  await expect(page.locator("[data-hero-wave], .hero-wave__control")).toHaveCount(0);
  const pageBackground = await page.locator("body").evaluate(element => getComputedStyle(element).backgroundColor);
  const surfaces = await page.locator(".home-content, .journey").evaluateAll(elements => elements.map(element => ({
    className: element.className,
    background: getComputedStyle(element).backgroundColor,
    blur: getComputedStyle(element).backdropFilter,
  })));
  expect(surfaces).toHaveLength(2);
  for (const surface of surfaces) {
    if (surface.className.includes("home-content")) expect(surface.background).toBe(pageBackground);
    expect(surface.blur).toBe("none");
  }
});

test("Global Index includes five core destinations and two supporting resources", async ({ page }) => {
  await page.goto("/index.html");
  const menu = page.getByRole("button", { name: "Index", exact: true });
  await expect(menu).toBeVisible();
  await menu.click();
  const navigation = page.getByRole("navigation", { name: "All destinations" });
  const labels = await navigation.locator(".site-index__link > span:last-child").allTextContents();
  expect(labels).toEqual(["Work", "Experiments", "About", "Essays", "Contact", "Process", "Accessibility"]);
});

test("Index navigation rows have deliberate inner padding and clear hit areas", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/essays.html");
    const menu = page.getByRole("button", { name: "Index", exact: true });
    if (!(await menu.isVisible())) continue;
    await menu.click();
    const rows = page.locator(".site-index__destinations .site-index__link");
    await expect(rows).toHaveCount(7);
    const dimensions = await rows.evaluateAll(items => items.map(item => {
      const style = getComputedStyle(item);
      const rect = item.getBoundingClientRect();
      return { left: parseFloat(style.paddingLeft), right: parseFloat(style.paddingRight), height: rect.height };
    }));
    for (const row of dimensions) {
      expect(row.left).toBeGreaterThanOrEqual(12);
      expect(row.right).toBeGreaterThanOrEqual(12);
      expect(row.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
  }
});

test("Essay cards maintain internal padding at mobile and desktop widths", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/essays.html");
    const cards = page.locator(".editorial-index--notes .editorial-index__row");
    await expect(cards).toHaveCount(2);
    for (const card of await cards.all()) {
      const geometry = await card.evaluate(element => {
        const cs = getComputedStyle(element);
        const card = element.getBoundingClientRect();
        const title = element.querySelector(".writing-item__title").getBoundingClientRect();
        return { left: parseFloat(cs.paddingLeft), right: parseFloat(cs.paddingRight),
          titleInset: title.left - card.left };
      });
      expect(geometry.left).toBeGreaterThanOrEqual(16);
      expect(geometry.right).toBeGreaterThanOrEqual(16);
      expect(geometry.titleInset).toBeGreaterThanOrEqual(16);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});

test("@interaction index: Mobile navigation has a focus-trapped index", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/index.html");
  const menu = page.getByRole("button", { name: "Index" });
  const dialog = page.getByRole("dialog", { name: "Index" });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(dialog).toBeHidden();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Work" })).toBeVisible();
  await captureState(testInfo, dialog, "index-open");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
});

test("About exposes the CV only when configured", async ({ page }) => {
  await page.goto("/about.html");
  const cv = page.locator('[data-mount="cv"] a[download]');
  if (await cv.count()) await expect(cv).toHaveAttribute("href", /\.(pdf|docx?)$/i);
  else await expect(page.locator('[data-mount="cv"]')).toBeEmpty();
});

test("Mobile Work folders are readable without horizontal overflow", async ({ page }) => {
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/work.html");
    const titles = page.locator(".project-folder__title");
    await expect(titles).toHaveCount(4);
    for (const element of await titles.all()) {
      const geometry = await element.evaluate(node => ({
        scrollWidth: node.scrollWidth,
        width: node.clientWidth,
        height: node.getBoundingClientRect().height,
      }));
      expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width + 2);
      expect(geometry.height).toBeGreaterThan(20);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(1);
  }
});

test("Work folders carry the four approved published projects on numbered cardstock covers", async ({ page }) => {
  await page.goto("/work.html");
  const links = page.locator(".project-folder__link");
  await expect(links).toHaveCount(4);
  await expect(page.locator(".project-folder__title")).toHaveText([
    "TEDx Rivers State University", "Rivo Studio", "ChopBox", "Kiki-Joshua"
  ]);
  await expect(page.locator(".project-folder__tab-number")).toHaveText(["01", "02", "03", "04"]);
  await expect(page.locator(".project-folder__visual img")).toHaveCount(0);
  await expect(links.nth(0)).toHaveAttribute("href","work/tedx-rsu.html");
  await expect(links.nth(1)).toHaveAttribute("href","work/rivo.html");
  await expect(links.nth(2)).toHaveAttribute("href","work/chopbox.html");
  await expect(page.locator(".project-archive__progress li")).toHaveCount(2);
  await expect(page.locator(".filing-cabinet,.filing-cabinet__three-canvas")).toHaveCount(0);
});

test("@interaction work: Work folder links expose content without hover and retain keyboard focus", async ({ page, isMobile }, testInfo) => {
  await page.goto("/work.html");
  const first = page.locator(".project-folder__link").first();
  await expect(first).toBeVisible();
  await captureState(testInfo, first, "folder-rest");
  await first.focus();
  await expect(first).toBeFocused();
  await expect(first.locator(".project-folder__front")).toBeVisible();
  await captureState(testInfo, first, "folder-focus");
  if (!isMobile) {
    await first.hover();
    await expect.poll(() => first.locator("xpath=..").evaluate(el => getComputedStyle(el).transform))
      .toBe("none");
    await captureState(testInfo, first, "folder-hover");
  }
});

test("@interaction experiments: Experiments presents seven 4:5 posters inside the navigable page", async ({ page }, testInfo) => {
  await page.goto("/experiments.html");
  await expect(page.locator("[data-experiments-viewport]")).toBeVisible();
  await expect(page.locator(".experiment-poster")).toHaveCount(7);
  await expect(page.locator(".experiment-poster__face").first()).toHaveCSS("aspect-ratio", "4 / 5");
  await expect(page.getByRole("navigation", { name: "Experiments navigation" })).toBeVisible();
  await expect(page.locator("[data-experiments-index]")).toBeVisible();
  await expect(page.locator("[data-experiment-title]")).toContainText("Wada Sanzō");
  await captureState(testInfo, page.locator("[data-experiments-viewport]"), "poster-rest");
});

test("retired community route redirects to Experiments", async ({ page }) => {
  await page.goto("/community.html");
  await expect(page).toHaveURL(/\/experiments\.html$/);
  await expect(page.locator(".experiment-poster")).toHaveCount(7);
});

test("stored theme preference persists", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("color-theme", "dark"));
  await page.goto("/index.html");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("@interaction theme: masthead theme picker supports pointer, keyboard and the system preference", async ({ page, isMobile }, testInfo) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/index.html");
  const picker = page.getByRole("group", { name: "Theme", exact: true });
  const light = picker.getByRole("radio", { name: "Light theme" });
  const dark = picker.getByRole("radio", { name: "Dark theme" });
  const system = picker.getByRole("radio", { name: "System theme" });
  const root = page.locator("html");

  await expect(system).toBeChecked();
  await captureState(testInfo, picker, "theme-system-rest");
  if (isMobile) await light.tap();
  else await light.click();
  await captureState(testInfo, picker, isMobile ? "theme-touch-selected" : "theme-pointer-selected");
  await expect(light).toBeChecked();
  await light.press("ArrowRight");
  await expect(dark).toBeFocused();
  await captureState(testInfo, picker, "theme-keyboard-focus");
  await expect(dark).toBeChecked();
  await expect(root).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(dark).toBeChecked();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await system.click();
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(system).toBeChecked();
});

test("@interaction motion: client logo scrolling can be paused and resumed", async ({ page }, testInfo) => {
  await page.goto("/index.html");
  const marquee = page.locator(".client-marquee");
  await marquee.scrollIntoViewIfNeeded();
  await expect(marquee).toHaveAttribute("data-marquee-state", "playing");
  await page.getByRole("button", { name: "Pause logo scrolling" }).click();
  await expect(marquee).toHaveAttribute("data-marquee-state", "paused");
  await captureState(testInfo, marquee, "marquee-paused");
  await page.getByRole("button", { name: "Resume logo scrolling" }).click();
  await expect(marquee).toHaveAttribute("data-marquee-state", "playing");
});

test("@interaction motion: client marquee responds to the site motion preference immediately", async ({ page }, testInfo) => {
  await page.goto("/index.html");
  const marquee = page.locator(".client-marquee");
  await marquee.scrollIntoViewIfNeeded();
  await expect(marquee).toHaveAttribute("data-marquee-state", "playing");
  await page.evaluate(() => document.documentElement.dataset.motion = "reduced");
  await expect(marquee).toHaveAttribute("data-marquee-state", "paused");
  await captureState(testInfo, marquee, "marquee-reduced-motion");
  await page.evaluate(() => document.documentElement.dataset.motion = "full");
  await expect(marquee).toHaveAttribute("data-marquee-state", "playing");
});

test("@a11y explicit focus and field descriptions", async ({ page }) => {
  await page.goto("/contact.html");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  for (const name of ["name", "email", "interest", "message"]) {
    const field = page.locator(`[name="${name}"]`);
    const ids = (await field.getAttribute("aria-describedby"))?.split(/\s+/) || [];
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) await expect(page.locator(`#${id}`)).toBeAttached();
  }
});

test("@a11y full WCAG text spacing does not hide content or create overflow", async ({ page }) => {
  await page.goto("/contact.html");
  await page.addStyleTag({ content: "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}" });
  await settle(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send inquiry" })).toBeVisible();
});

test("@a11y forced colours retain the primary experience", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Forced colours are asserted in Chromium");
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/index.html");
  expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const mastheadBrand = page.getByRole("link", { name: /Miebaka Joshua, home/i });
  await expect(mastheadBrand).toBeVisible();
  await mastheadBrand.focus();
  const forced = await mastheadBrand.evaluate(element => ({ color: getComputedStyle(element).color, adjust: getComputedStyle(element).forcedColorAdjust }));
  expect(forced.color).not.toBe("");
  expect(forced.adjust).toBe("auto");
});

test("@a11y 200% zoom retains content and avoids horizontal overflow", async ({ page }) => {
  await page.goto("/index.html");
  await page.evaluate(() => { document.documentElement.style.zoom = "2"; });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /Miebaka Joshua, home/i })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("navigation works without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${baseURL}/index.html`);
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/work(?:\.html)?$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Selected work");
  await context.close();
});

test("each visible folder tab activates its own native route", async ({ page }) => {
  for (const width of [390,900,1440]) {
    await page.setViewportSize({width,height:1000});
    for (const slug of ["tedx-rsu","rivo","chopbox","kiki-joshua-notepad"]) {
      await page.goto("/work.html");
      const folder = page.locator('.project-folder[data-slug="' + slug + '"]');
      await expect(folder.locator(".project-folder__paper")).toHaveCount(5);
      const link = folder.locator(".project-folder__link");
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeVisible();
      await folder.locator(".project-folder__tab").click();
      await expect(page).toHaveURL(new RegExp("/work/"+slug+"\\.html$"));
    }
  }
});

test("playbook: selected projects remain readable in both themes and without JavaScript", async ({ browser }, testInfo) => {
  for (const colorScheme of ["light", "dark"]) {
    const context = await browser.newContext({ colorScheme, javaScriptEnabled: false, reducedMotion: "reduce", viewport: testInfo.project.use.viewport });
    try {
      const page = await context.newPage();
      for (const route of ["/", "/work.html"]) {
        await page.goto(route);
        const links = page.locator(".project-folder__link");
        await expect(links).toHaveCount(4);
        for (const link of await links.all()) await expect(link.locator(".project-folder__outcome")).toBeVisible();
        const overlaps = await links.evaluateAll(nodes => nodes.some((node, i) => nodes.slice(i + 1).some(other => {
          const a = node.getBoundingClientRect(), b = other.getBoundingClientRect();
          return Math.min(a.right,b.right) - Math.max(a.left,b.left) > 1 && Math.min(a.bottom,b.bottom) - Math.max(a.top,b.top) > 1;
        })));
        expect(overlaps).toBe(false);
        expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      }
      await page.goto("/work/tedx-rsu.html");
      await expect(page.getByText("Documented outcome", { exact: true })).toBeVisible();
      await expect(page.locator(".case-chapter")).toHaveCount(6);
      await expect(page.getByRole("link", { name: "Email directly" })).toBeVisible();
    } finally { await context.close(); }
  }
});
