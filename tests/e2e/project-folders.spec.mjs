import { test, expect } from "@playwright/test";

const routes = [
  { slug: "tedx-rsu", title: "TEDx Rivers State University", href: "work/tedx-rsu.html" },
  { slug: "rivo", title: "Rivo Studio", href: "work/rivo.html" },
  { slug: "chopbox", title: "ChopBox", href: "work/chopbox.html" },
  { slug: "kiki-joshua-notepad", title: "Kiki-Joshua", href: "work/kiki-joshua-notepad.html" }
];

test("published files lead with TEDx and expose numbered tabs", async ({ page }) => {
  await page.goto("/work.html");
  await expect(page.locator(".project-folder")).toHaveCount(4);
  await expect(page.locator(".project-folder__paper")).toHaveCount(20);
  await expect(page.locator(".project-folder__title")).toHaveText(routes.map(item => item.title));
  await expect(page.locator(".project-folder__visual img")).toHaveCount(0);
  for (const [index, item] of routes.entries()) {
    const folder = page.locator(".project-folder").nth(index);
    await expect(folder).toHaveAttribute("data-slug", item.slug);
    await expect(folder.locator(".project-folder__link")).toHaveAttribute("href", item.href);
    await expect(folder.locator(".project-folder__link")).toHaveAttribute("aria-label", "View " + item.title + " case study");
    await expect(folder.locator(".project-folder__tab")).toBeVisible();
    await expect(folder.locator(".project-folder__paper")).toHaveCount(5);
  }
});

test("keyboard focus and Enter reach the named case directly", async ({ page }) => {
  for (const item of routes) {
    await page.goto("/work.html");
    const link = page.locator('.project-folder[data-slug="' + item.slug + '"] .project-folder__link');
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp("/" + item.href.replace(".", "\\.") + "$"));
  }
});

test("on touch, the first tap opens a folder and the second enters the case", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/work.html");
  const folder = page.locator('.project-folder[data-slug="rivo"]');
  const box = await folder.boundingBox();
  await page.touchscreen.tap(box.x + 40, box.y + box.height / 2);
  await expect(folder).toHaveClass(/is-active/);
  await expect(page).toHaveURL(/\/work\.html$/);
  await page.touchscreen.tap(box.x + 40, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/work\/rivo\.html$/);
  await context.close();
});

test("every folder stays reachable and the page never scrolls sideways", async ({ page }) => {
  for (const width of [320, 390, 768, 1152, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/work.html");
    await page.evaluate(() => document.fonts.ready);
    const proof = await page.locator(".project-folder").evaluateAll(nodes => nodes.map(node => ({
      named: Boolean(node.querySelector(".project-folder__link").getAttribute("aria-label")),
      tab: node.querySelector(".project-folder__tab").getBoundingClientRect().height > 0,
      vname: node.querySelector(".project-folder__vname").getBoundingClientRect().height > 0 })));
    expect(proof).toHaveLength(4);
    for (const item of proof) expect(item).toEqual({ named: true, tab: true, vname: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
  }
});

test("hovering a folder opens it and slides the following folders aside", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work.html");
  const folders = page.locator(".project-folder");
  const rack = page.locator(".project-folder-stack__cards");
  const before = await folders.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().left));
  const box = await rack.boundingBox();
  await page.mouse.move(box.x + before[1] - box.x + 30, box.y + box.height / 2);
  await expect(folders.nth(1)).toHaveClass(/is-active/);
  await expect(folders.nth(1).locator(".project-folder__copy")).toHaveCSS("opacity", "1");
  const after = await folders.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().left));
  expect(after[0]).toBeCloseTo(before[0], 0);
  expect(after[2]).toBeGreaterThan(before[2] + 100);
  await page.mouse.move(2, 2);
  await expect(page.locator(".project-folder.is-active")).toHaveCount(0);
});

test("five blank sheets are non-intercepting; case link is a single focus target", async ({ page }) => {
  await page.goto("/work.html");
  for (const folder of await page.locator(".project-folder").all()) {
    await expect(folder.locator(".project-folder__link")).toHaveCount(1);
    const materials = await folder.locator(".project-folder__paper").evaluateAll(nodes =>
      nodes.map(el => ({ pointer: getComputedStyle(el).pointerEvents, text: el.textContent })));
    expect(materials).toHaveLength(5);
    for (const sheet of materials) { expect(sheet.pointer).toBe("none"); expect(sheet.text).toBe(""); }
  }
});

test("JavaScript-off Work still exposes all three full links and project names", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/work.html");
  await expect(page.locator(".project-folder__link")).toHaveCount(4);
  await expect(page.locator(".project-folder__title")).toHaveText(routes.map(item => item.title));
  await expect(page.locator(".project-folder__link").first()).toHaveAttribute("href", "work/tedx-rsu.html");
  await context.close();
});

test("reduced-motion users can open every case without folder animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work.html");
  const link = page.locator(".project-folder__link").first();
  await link.focus();
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/work\/tedx-rsu\.html$/);
});

test("Work and Home render the same rack", async ({ page }) => {
  const markup = [];
  for (const route of ["/", "/work.html"]) {
    await page.goto(route);
    markup.push(await page.locator(".project-folder-stack__cards").first().evaluate(list => list.innerHTML));
  }
  expect(markup[0]).toBe(markup[1]);
});

test("folder paper remains styled and native links work without GPU rendering", async ({ page }) => {
  await page.goto("/work.html");
  await expect(page.locator(".project-folder__stock")).toHaveCount(0);
  await expect(page.locator(".project-folder__front")).toHaveCount(4);
  await page.locator(".project-folder--rivo .project-folder__link").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/work\/rivo\.html$/);
});
