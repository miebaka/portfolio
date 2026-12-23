/* Real-browser checks of dist/: mobile layout, touch targets, keyboard, focus, dialogs, reduced motion.
   Run: npm run check:browser   (needs a Chrome or Chromium; set CHROME_PATH if it is not auto-detected) */
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright-core";

const dist = resolve("dist");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".xml": "application/xml" };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
  const file = join(dist, p);
  if (!file.startsWith(dist) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" }); createReadStream(file).pipe(res);
}).listen(0);
const origin = `http://localhost:${server.address().port}`;

const executablePath = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const pages = ["index.html", "work.html", "work/rivo.html", "work/tedx-rsu.html", "work/chopbox.html", "work/kiki-joshua-notepad.html", "about.html", "process.html", "contact.html", "experiments.html", "essays.html", "essays/when-the-swoosh-lost-its-soul.html", "privacy.html", "accessibility.html", "404.html"];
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
    /* Text printed over other text, and prose squeezed into a sliver. */
    const clash = await page.evaluate(() => [...document.querySelectorAll(".ledger li, .facts, .section__head, .plates__row, .lab__head")].flatMap((group) => {
      const boxes = [...group.children].filter((c) => c.getClientRects().length).map((c) => { const r = document.createRange(); r.selectNodeContents(c); return [c, r.getBoundingClientRect()]; });
      return boxes.flatMap(([a, p], i) => boxes.slice(i + 1).filter(([, q]) => p.width && q.width && p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1).map(([b]) => `${a.className || a.tagName} over ${b.className || b.tagName}`));
    }).slice(0, 2));
    if (clash.length) fail(where, "overlapping content: " + clash.join(", "));
    const thin = await page.evaluate(() => [...document.querySelectorAll(".prose, .chapter > p, .article-body > p")].filter((el) => el.getBoundingClientRect().width < Math.min(260, innerWidth * .6)).length);
    if (thin) fail(where, `${thin} block(s) of prose squeezed below a readable measure`);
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
  if (await page.locator(".rack.as-index").count()) await page.click(".view-toggle");
  const count = await page.locator(".folder").count();
  if (count < 4 || count !== await page.locator(".folder a").count()) fail("archive", "every folder must open a case study");
  for (let i = 0; i < count; i++) { await page.locator(".folder__link").nth(i).focus(); await page.waitForTimeout(80);
    if (!(await page.evaluate((n) => document.querySelectorAll(".folder")[n].classList.contains("is-active"), i))) fail(`rack ${w}px`, `folder ${i + 1} does not open on focus`); }
  /* Contact form: errors are announced and linked. */
  await page.goto(`${origin}/contact.html`); await page.click(".contact__submit button");
  const invalid = await page.evaluate(() => [...document.querySelectorAll("[aria-invalid=true]")].map((e) => e.id));
  if (invalid.length < 3) fail(`contact ${w}px`, "empty submit does not flag name, email and message");
  if (!(await page.evaluate(() => document.getElementById("form-status").getAttribute("role") === "status"))) fail(`contact ${w}px`, "status region missing");
  await page.context().close();
}

/* First paint: the gradient and its text colour are right before the modules arrive. */
for (const scheme of ["light", "dark"]) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme })).newPage();
  const colours = () => page.evaluate(() => { const s = document.documentElement; return [s.dataset.ramp, s.style.getPropertyValue("--page-top"), s.style.getPropertyValue("--page-bottom")].join("|"); });
  for (const path of ["index.html", "work/rivo.html"]) {
    await page.route("**/main.js", (route) => route.abort());
    await page.goto(`${origin}/${path}`); const before = await colours();
    await page.unroute("**/main.js");
    await page.goto(`${origin}/${path}`); await page.waitForFunction(() => document.documentElement.dataset.motion); const after = await colours();
    if (before.startsWith("|") || before !== after) fail(`first paint ${path} ${scheme}`, `${before} becomes ${after}`);
  }
  await page.context().close();
}

/* Case studies: every local image opens in the viewer and focus comes back. */
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(`${origin}/work/rivo.html`);
  const shots = await page.locator(".shot__inspect").count();
  if (shots !== 8) fail("viewer", `${shots} of 8 Rivo images can be inspected`);
  await page.locator(".shot__inspect").nth(1).click();
  await page.keyboard.press("ArrowRight");
  if (!(await page.locator(".media-inspector__count").textContent()).startsWith("3 of 8")) fail("viewer", "arrow key does not advance");
  await page.keyboard.press("Escape");
  if (!(await page.evaluate(() => document.activeElement?.classList.contains("shot__inspect")))) fail("viewer", "focus not returned to the image");
  await page.context().close();
}

/* Viewer on a phone: at least as large as on the page, zoomable, and a clean caption. */
{
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
  await page.goto(`${origin}/work/tedx-rsu.html`);
  const shot = page.locator(".shot__inspect").nth(1); await shot.scrollIntoViewIfNeeded();
  const inline = (await shot.locator("img").boundingBox()).width;
  await shot.click(); await page.waitForTimeout(300);
  const width = () => page.evaluate(() => document.querySelector(".media-inspector img").getBoundingClientRect().width);
  if (await width() < inline) fail("viewer 390px", "image is smaller than on the page");
  if (/plate/i.test(await page.locator(".media-inspector__caption").textContent())) fail("viewer 390px", "caption repeats the plate number");
  await page.locator(".media-inspector img").click();
  if (await width() < 390 * 1.8) fail("viewer 390px", "tapping does not zoom");
  await page.context().close();
}

/* Images: sharp enough for their slot, and not far larger than it. */
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const path of pages) {
    /* A fresh context each time: Chrome prefers a larger file it has already cached. */
    const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
    await page.goto(`${origin}/${path}`);
    const off = await page.evaluate(async () => {
      const images = [...document.querySelectorAll("main picture img")].filter((i) => i.getClientRects().length);
      images.forEach((i) => { i.loading = "eager"; }); await Promise.allSettled(images.map((i) => i.decode()));
      return images.flatMap((i) => {
        const file = Number(i.currentSrc.match(/-(\d+)\.\w+(?:\?|$)/)?.[1]), type = i.currentSrc.match(/\.\w+(?=\?|$)/)[0];
        const set = [...i.closest("picture").querySelectorAll("source, img")].map((s) => s.srcset).find((s) => s.includes(type)), widths = [...set.matchAll(/ (\d+)w/g)].map((m) => Number(m[1]));
        const slot = i.getBoundingClientRect().width, best = widths.find((x) => x >= slot) ?? widths.at(-1), next = widths[widths.indexOf(best) + 1] ?? best;
        return file < best * .7 || file > next ? [`${i.currentSrc.split("/").at(-1).split("?")[0]} in ${Math.round(slot)}px`] : [];
      }).slice(0, 3);
    });
    if (off.length) fail(`${path} ${w}px`, "badly sized image: " + off.join(", "));
    await page.context().close();
  }
}

/* The first screen says who this is and shows work; hiring managers find the CV. */
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await page.goto(`${origin}/index.html`);
  if (!(await page.locator(".masthead__brand").innerText()).includes("Miebaka Joshua")) fail(`home ${w}px`, "no name in the header");
  if ((await page.locator(".plate img").first().boundingBox()).y > h - 100) fail(`home ${w}px`, "no work on the first screen");
  await page.goto(`${origin}/about.html`);
  if (!(await page.locator("main", { hasText: "Request my CV" }).count()) && !(await page.locator("main a[download]").count())) fail(`about ${w}px`, "no CV route");
  /* Index view: remembered after visiting a case, and no fold line through the rows. */
  await page.goto(`${origin}/work.html`);
  if (w === 390 && !(await page.locator(".rack.as-index").count())) fail("mobile archive", "expected a list on small screens");
  if (await page.locator(".rack.as-index").count()) await page.click(".view-toggle");
  await page.click(".view-toggle");
  if (await page.evaluate(() => getComputedStyle(document.querySelector(".folder__front"), "::after").content) !== "none") fail(`index view ${w}px`, "stray fold line");
  await page.goto(`${origin}/work/rivo.html`); await page.goto(`${origin}/work.html`);
  if (!(await page.locator(".rack.as-index").count())) fail(`index view ${w}px`, "choice is forgotten");
  await page.context().close();
}

/* Contact: a refused send says so and offers the message as an email. */
{
  const page = await (await browser.newContext()).newPage();
  await page.route("**/api/contact", (route) => route.fulfill({ status: 500, contentType: "application/json", body: "{}" }));
  await page.goto(`${origin}/contact.html`);
  await page.fill("#name", "Ada"); await page.fill("#email", "ada@example.com"); await page.fill("#message", "Hello there");
  await page.click(".contact__submit button"); await page.waitForTimeout(200);
  if (!/did not send/.test(await page.locator("#form-status").textContent())) fail("contact", "a refused send is not reported plainly");
  if (!decodeURIComponent(await page.locator("[data-draft-link] a").getAttribute("href")).includes("Hello there")) fail("contact", "no email draft offered after failure");
  await page.context().close();
}

/* Without JavaScript the words, images and links are all still there. */
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })).newPage();
  await page.goto(`${origin}/index.html`);
  if (await page.locator(".clients__pause").isVisible()) fail("no JavaScript", "marquee pause is shown but cannot work");
  /* Dark ink on light paper (or the reverse): the hero must not depend on the scripted gradient. */
  const [ink, back] = await page.evaluate(() => [getComputedStyle(document.querySelector(".hero h1")).color, getComputedStyle(document.querySelector(".hero")).backgroundImage]);
  if (back !== "none") fail("no JavaScript", `hero text ${ink} sits on ${back}`);
  const links = await page.locator("#selected-work a.plate:visible").evaluateAll(nodes => nodes.map(a => a.href));
  if (new Set(links).size < 4 || links.length !== new Set(links).size) fail("no JavaScript", "expected four distinct featured projects");
  await page.goto(`${origin}/work.html`);
  if (!await page.locator(".rack.as-index").count() || await page.locator(".folder__outcome:visible").count() < 4 ||
      await page.locator(".rack__list").evaluate(list => list.scrollWidth > list.clientWidth + 1))
    fail("no JavaScript", "archive must show descriptions without sideways scrolling");
  if (await page.locator(".folder a:visible").count() < 4) fail("no JavaScript", "archive is not reachable");
  if (await page.locator(".site-footer .motion").isVisible()) fail("no JavaScript", "motion control is shown but cannot work");
  await page.context().close();
}

/* The footer motion control works and overrides the device in both directions. */
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })).newPage();
  await page.goto(`${origin}/index.html`);
  const loops = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity).length);
  await page.click('.site-footer [data-motion="full"]'); await page.waitForTimeout(200);
  if (!(await loops())) fail("motion control", '"Full" does not restore motion');
  await page.click('.site-footer [data-motion="reduce"]'); await page.waitForTimeout(200);
  if (await loops()) fail("motion control", '"Reduce" leaves loops running');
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
console.log("Browser checks passed: " + pages.length + " pages x 4 widths x 2 themes, keyboard, dialogs, form, rack, first paint, viewer, no JavaScript, motion.");
