/* Real-browser checks of dist/: mobile layout, touch targets, keyboard, focus, dialogs, reduced motion.
   Run: npm run check:browser   (needs a Chrome or Chromium; set CHROME_PATH if it is not auto-detected) */
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright-core";

const dist = resolve("dist");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".otf": "font/otf", ".json": "application/json", ".xml": "application/xml" };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
  const file = join(dist, p);
  if (!file.startsWith(dist) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" }); createReadStream(file).pipe(res);
}).listen(0);
const origin = `http://localhost:${server.address().port}`;

const executablePath = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const pages = ["index.html", "work.html", "work/rivo.html", "work/tedx-rsu.html", "work/chopbox.html", "about.html", "process.html", "contact.html", "experiments.html", "essays.html", "essays/when-the-swoosh-lost-its-soul.html", "privacy.html", "accessibility.html", "404.html"];
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const external = /behance\.net|ERR_TUNNEL|ERR_PROXY|ERR_NAME|ERR_INTERNET/;

for (const scheme of ["light", "dark"]) for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: w < 800 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !external.test(m.text())) errors.push(m.text()); });
  for (const path of pages) {
    const where = `${path} ${scheme} ${w}px`;
    errors.length = 0;
    await page.goto(`${origin}/${path}`); await page.waitForTimeout(250);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail(where, "page scrolls sideways");
    /* Wide children that escape their container (excluding intentional scrollers). */
    const wide = await page.evaluate(() => [...document.querySelectorAll("main *, footer *")].filter((el) => {
      if (el.closest(".rack__list, .lab__viewport, .clients, .clients__track, dialog, .toc, .contact__trap")) return false;
      const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1);
    }).slice(0, 3).map((el) => el.tagName.toLowerCase() + "." + el.className));
    if (wide.length) fail(where, "content outside the viewport: " + wide.join(", "));
    /* WCAG 2.2 target size (2.5.8): 24px minimum, inline text links exempt. */
    const small = await page.evaluate(() => [...document.querySelectorAll("button, [role=button], input:not([type=hidden]), select, textarea, .masthead a, .site-footer a, .pill, .btn")]
      .filter((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && s.visibility !== "hidden" && !el.closest("dialog:not([open])") && !el.closest(".contact__trap") && (r.width < 24 || r.height < 24); })
      .slice(0, 3).map((el) => (el.textContent.trim() || el.className).slice(0, 30)));
    if (small.length) fail(where, "targets under 24px: " + small.join(", "));
    const broken = await page.evaluate(async () => { await Promise.all([...document.images].map((i) => (i.loading === "lazy" ? (i.loading = "eager") : 0)));
      await new Promise((r) => setTimeout(r, 400));
      return [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && !i.closest("dialog") && !/behance/.test(i.currentSrc)).map((i) => i.currentSrc.slice(-50)).slice(0, 3); });
    if (broken.length) fail(where, "images failed: " + broken.join(", "));
    if (errors.length) fail(where, "console: " + errors[0]);
  }
  await ctx.close();
}

/* Keyboard and dialogs (once, desktop and mobile). */
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await page.goto(`${origin}/index.html`);
  await page.keyboard.press("Tab");
  if (!(await page.evaluate(() => document.activeElement?.classList.contains("skip-link")))) fail(`keyboard ${w}px`, "first Tab does not reach the skip link");
  await page.keyboard.press("Enter");
  if (!(await page.evaluate(() => location.hash === "#main"))) fail(`keyboard ${w}px`, "skip link does not jump to main");
  /* Every focusable element shows a visible focus indicator. */
  await page.goto(`${origin}/contact.html`);
  const unfocused = [];
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const ring = await page.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return "none"; const s = getComputedStyle(el); const visible = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 || s.boxShadow !== "none"; return visible ? "ok" : (el.tagName + "." + el.className); });
    if (ring !== "ok" && ring !== "none") unfocused.push(ring);
  }
  if (unfocused.length) fail(`keyboard ${w}px`, "no visible focus on: " + [...new Set(unfocused)].join(", "));
  /* Index dialog: opens, traps Esc, returns focus. */
  await page.goto(`${origin}/about.html`);
  const opener = page.locator("[data-index-open]");
  if (await opener.isVisible()) {
    await opener.click(); if (!(await page.evaluate(() => document.getElementById("site-index").open))) fail(`index ${w}px`, "did not open");
    await page.keyboard.press("Escape");
    if (await page.evaluate(() => document.getElementById("site-index").open)) fail(`index ${w}px`, "Escape did not close");
    if (!(await page.evaluate(() => document.activeElement?.hasAttribute("data-index-open")))) fail(`index ${w}px`, "focus not returned to the Index button");
  }
  /* Rack: a keyboard user can reach every folder and see it open. */
  await page.goto(`${origin}/work.html`);
  const count = await page.locator(".folder").count();
  for (let i = 0; i < count; i++) { await page.locator(".folder__link").nth(i).focus(); await page.waitForTimeout(80);
    if (!(await page.evaluate((n) => document.querySelectorAll(".folder")[n].classList.contains("is-active"), i))) fail(`rack ${w}px`, `folder ${i + 1} does not open on focus`); }
  /* Contact form: errors are announced and linked. */
  await page.goto(`${origin}/contact.html`); await page.click(".contact__submit button");
  const invalid = await page.evaluate(() => [...document.querySelectorAll("[aria-invalid=true]")].map((e) => e.id));
  if (invalid.length < 3) fail(`contact ${w}px`, "empty submit does not flag name, email and message");
  if (!(await page.evaluate(() => document.getElementById("form-status").getAttribute("role") === "status"))) fail(`contact ${w}px`, "status region missing");
  await page.context().close();
}

/* Reduced motion: nothing loops. */
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })).newPage();
  await page.goto(`${origin}/index.html`); await page.waitForTimeout(300);
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity).map((a) => a.animationName || "animation"));
  if (running.length) fail("reduced motion", "looping animations still run: " + running.join(", "));
  if (await page.evaluate(() => document.documentElement.dataset.motion) !== "reduced") fail("reduced motion", "data-motion is not reduced");
}

await browser.close(); server.close();
if (failures.length) { console.error(`${failures.length} browser check failure(s):\n` + [...new Set(failures)].map((f) => " - " + f).join("\n")); process.exit(1); }
console.log("Browser checks passed: " + pages.length + " pages x 4 widths x 2 themes, keyboard, dialogs, form, rack, reduced motion.");
