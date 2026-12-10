import { test, expect } from "@playwright/test";

test("keyboard gallery selection updates the active poster synchronously", async ({ page }) => {
  await page.goto("/experiments.html");
  await expect(page.locator("[data-experiments-ready]")).toBeVisible();
  const viewport = page.locator(".experiments-spatial__viewport");
  await viewport.focus();
  const result = await viewport.evaluate(node => {
    const before = node.querySelector("[data-experiment-card][data-active]")?.dataset.title;
    node.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    const after = node.querySelector("[data-experiment-card][data-active]")?.dataset.title;
    return { before, after, hash: location.hash };
  });
  expect(result.before).toBeTruthy();
  expect(result.after).toBeTruthy();
  expect(result.after).not.toBe(result.before);
  expect(result.hash).toMatch(/^#study-\d{2}$/);
});

test("reduced motion skips the homepage loading overlay", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/index.html");
  await expect(page.locator(".page-loader")).toHaveCount(0);
  await expect(page.locator(".home-landing h1")).toBeVisible();
});

test("case links retain immediate native keyboard navigation", async ({ page }) => {
  await page.goto("/work.html");
  const link = page.locator(".project-folder__link").first();
  await expect(link).toBeVisible();
  const href = await link.getAttribute("href");
  expect(href).toBeTruthy();
  await link.focus();
  await Promise.all([page.waitForURL(url => url.pathname.endsWith(href.replace(/^\.\//, "").replace(/^\//, ""))), link.press("Enter")]);
  await expect(page.locator(".case-route-transition")).toHaveCount(0);
});
