import { test, expect } from "@playwright/test";

const cases = [
  ["/work/tedx-rsu.html", "TEDx Rivers State University"],
  ["/work/rivo.html", "Rivo Studio"],
  ["/work/chopbox.html", "ChopBox"],
  ["/work/kiki-joshua-notepad.html", "Kiki-Joshua"],
];

async function offset(page, subject, frame) {
  return page.evaluate(({ subject, frame }) => {
    const element = document.querySelector(subject);
    const parent = document.querySelector(frame);
    return element.getBoundingClientRect().top - parent.getBoundingClientRect().top;
  }, { subject, frame });
}

async function supported(page) {
  return page.evaluate(() =>
    CSS.supports("animation-timeline: view()") &&
    CSS.supports("animation-range: exit 0% exit 100%") &&
    matchMedia("(min-height: 32em)").matches
  );
}

async function scroll(page) {
  await page.evaluate(() => window.scrollTo({ top: 240, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
}

for (const colorScheme of ["light", "dark"]) {
  test(`homepage opening parallax preserves the cue in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("motion-preference", "full"));
    await page.goto("/index.html");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
    await page.evaluate(() => document.fonts.ready);
    const frame = ".home-landing--gradient";
    const inner = ".home-landing__inner";
    const cue = ".scroll-cue";
    const initial = await offset(page, inner, frame);
    const initialCue = await offset(page, cue, frame);
    const enhanced = await supported(page);
    await scroll(page);
    if (enhanced) {
      await expect.poll(() => offset(page, inner, frame)).toBeGreaterThan(initial + 1);
    } else {
      await expect.poll(() => offset(page, inner, frame)).toBeCloseTo(initial, 0);
    }
    await expect.poll(() => offset(page, cue, frame)).toBeCloseTo(initialCue, 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(inner)).not.toHaveCSS("animation-name", "opening-parallax-recede");
    await expect(page.locator(cue)).not.toHaveCSS("animation-name", "opening-parallax-counter");
    await expect.poll(() => offset(page, inner, frame)).toBeCloseTo(initial, 0);
    await expect(page.locator(cue)).toHaveAttribute("href", "#selected-work");
  });
}

for (const [path, title] of cases) {
  test(`case opening parallax: ${title}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("motion-preference", "full"));
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
    await page.evaluate(() => document.fonts.ready);
    const frame = ".case-cover__intro";
    const heading = frame + " > h1";
    const back = frame + " .case-back";
    await expect(page.locator(heading)).toHaveText(title);
    const initial = await offset(page, heading, frame);
    const backInitial = await offset(page, back, frame);
    const enhanced = await supported(page);
    await scroll(page);
    if (enhanced) {
      await expect.poll(() => offset(page, heading, frame)).toBeGreaterThan(initial + 1);
    } else {
      await expect.poll(() => offset(page, heading, frame)).toBeCloseTo(initial, 0);
    }
    await expect.poll(() => offset(page, back, frame)).toBeCloseTo(backInitial, 0);
    await page.evaluate(() => { document.documentElement.dataset.motion = "reduced"; });
    await expect(page.locator(heading)).not.toHaveCSS("animation-name", "opening-parallax-recede");
    await expect.poll(() => offset(page, heading, frame)).toBeCloseTo(initial, 0);
  });
}

const photoCounts = [
  ["/work/tedx-rsu.html", 4],
  ["/work/rivo.html", 6],
  ["/work/chopbox.html", 4],
  ["/work/kiki-joshua-notepad.html", 3],
];

for (const [path, count] of photoCounts) {
  test(`curated photo depth and intact documentation: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("motion-preference", "full"));
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
    const photos = page.locator('.case-shot[data-parallax="photo"]');
    await expect(photos).toHaveCount(count);
    const photo = photos.first();
    const image = photo.locator("img");
    const control = photo.locator(".case-shot__inspect");
    await expect(control).toHaveCount(1);
    await photo.scrollIntoViewIfNeeded();
    const enhanced = await page.evaluate(() =>
      CSS.supports("animation-timeline: view()") &&
      CSS.supports("animation-range: cover 0% cover 100%") &&
      matchMedia("(min-height: 32em)").matches
    );
    if (enhanced) await expect(image).toHaveCSS("animation-name", "editorial-photo-depth");
    await expect(page.locator(".case-shot:not([data-parallax]) img").first()).not.toHaveCSS("animation-name", "editorial-photo-depth");
    await control.focus();
    await expect(image).not.toHaveCSS("animation-name", "editorial-photo-depth");
    await control.press("Enter");
    await expect(page.locator(".media-inspector")).toBeVisible();
    await expect(page.locator(".media-inspector__stage img")).toHaveCSS("object-fit", "contain");
    await page.keyboard.press("Escape");
    await expect(control).toBeFocused();
    await page.evaluate(() => { document.documentElement.dataset.motion = "reduced"; });
    await expect(image).not.toHaveCSS("animation-name", "editorial-photo-depth");
  });
}

for (const [path, selector] of [["/index.html", ".home-profile__portrait"], ["/about.html", ".about-hero__media"]]) {
  test(`portrait motion respects the static preference: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("motion-preference", "full"));
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
    const portrait = page.locator(selector);
    const image = portrait.locator("img");
    await portrait.scrollIntoViewIfNeeded();
    const enhanced = await page.evaluate(() =>
      CSS.supports("animation-timeline: view()") &&
      CSS.supports("animation-range: cover 0% cover 100%") &&
      matchMedia("(min-height: 32em)").matches
    );
    if (enhanced) await expect(image).toHaveCSS("animation-name", "editorial-photo-depth");
    await page.evaluate(() => { document.documentElement.dataset.motion = "reduced"; });
    await expect(image).not.toHaveCSS("animation-name", "editorial-photo-depth");
    await expect(image).toBeVisible();
  });
}

for (const path of ["/index.html", "/work.html"]) {
  test(`paper depth leaves native folder controls intact: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("motion-preference", "full"));
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
    const folder = page.locator(".project-folder").first();
    const link = folder.locator(".project-folder__link");
    const sheets = folder.locator(".project-folder__paper");
    await expect(sheets).toHaveCount(5);
    await folder.scrollIntoViewIfNeeded();
    const enhanced = await page.evaluate(() =>
      CSS.supports("animation-timeline: view()") &&
      CSS.supports("animation-range: cover 0% cover 100%") &&
      matchMedia("(min-height: 32em)").matches
    );
    if (enhanced) await expect(sheets.first()).toHaveCSS("animation-name", "paper-parallax-settle");
    await link.focus();
    await expect(link).toBeFocused();
    await expect(sheets.first()).not.toHaveCSS("animation-name", "paper-parallax-settle");
    await expect(link).toHaveAttribute("href", /work\/tedx-rsu\.html/);
    await page.evaluate(() => { document.documentElement.dataset.motion = "reduced"; });
    await expect(sheets.first()).not.toHaveCSS("animation-name", "paper-parallax-settle");
  });
}

test("service motif depth leaves evidence links and hover transforms independent", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("motion-preference", "full"));
  await page.goto("/index.html");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
  const card = page.locator(".service-stack__card").first();
  const motif = card.locator(".motif-a");
  const link = card.locator(".service-stack__evidence");
  await card.scrollIntoViewIfNeeded();
  const enhanced = await page.evaluate(() =>
    CSS.supports("animation-timeline: view()") &&
    CSS.supports("animation-range: cover 0% cover 100%") &&
    matchMedia("(min-height: 32em)").matches
  );
  if (enhanced) await expect(motif).toHaveCSS("animation-name", "motif-parallax-depth");
  await link.focus();
  await expect(link).toBeFocused();
  await expect(motif).not.toHaveCSS("animation-name", "motif-parallax-depth");
  await page.evaluate(() => { document.documentElement.dataset.motion = "reduced"; });
  await expect(motif).not.toHaveCSS("animation-name", "motif-parallax-depth");
});
