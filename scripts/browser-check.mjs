/* Real-browser checks of dist/: mobile layout, touch targets, keyboard, focus, dialogs, reduced motion.
   Run: npm run check:browser   (needs a Chrome or Chromium; set CHROME_PATH if it is not auto-detected) */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { staticServer } from "./serve-static.mjs";

const server = staticServer("dist");
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const origin = `http://127.0.0.1:${server.address().port}`;

const executablePath = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);
let browser;
const pages = ["index.html", "work.html", "work/christian-poster-a-week.html", "work/rivo.html", "work/tedx-rsu.html", "work/chopbox.html", "work/kiki-joshua-notepad.html", "about.html", "contact.html", "experiments.html", "essays.html", "essays/when-the-swoosh-lost-its-soul.html", "essays/designing-for-disability-in-nigeria.html", "privacy.html", "accessibility.html", "404.html"];
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const external = /behance\.net|ERR_TUNNEL|ERR_PROXY|ERR_NAME|ERR_INTERNET/;
try {
  browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });

const viewports = [[320, 720], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
// Optional pixel regression checks. Record and compare with the same Chromium and OS.
const mode = process.env.VISUAL_CHECK;
if (mode) {
  if (!["record", "compare"].includes(mode)) throw new Error("Expected record or compare");
  const dir = "reports/visual-baselines";
  await mkdir(dir, { recursive: true });
  for (const colorScheme of ["light", "dark"]) for (const [width, height] of viewports) {
    const ctx = await browser.newContext({ viewport: { width, height }, colorScheme, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    async function capture(name) {
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled([...document.images].filter(img => {
          const rect = img.getBoundingClientRect();
          return rect.bottom > 0 && rect.top < innerHeight;
        }).map(img => img.decode()));
      });
      const file = dir + "/" + name + "-" + width + "-" + colorScheme + ".png";
      const png = await page.screenshot({ animations: "disabled" });
      if (mode === "record") await writeFile(file, png);
      else if (!png.equals(await readFile(file))) {
        await writeFile(file + ".actual.png", png);
        fail(file, "visible change");
      }
    }
    await page.goto(origin + "/index.html");
    await page.locator(".cue").focus();
    await capture("hero-focus");
    await page.locator("[data-index-open]").click();
    await capture("menu");
    await page.keyboard.press("Escape");
    await page.locator(".service__head button").last().click();
    await capture("services");
    await page.goto(origin + "/work/rivo.html#system");
    await page.waitForSelector(".toc__picker", { state: "attached" });
    await capture("chapter");
    await ctx.close();
  }
}
for (const scheme of ["light", "dark"]) for (const [w, h] of viewports) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: w < 800 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !external.test(m.text() + " " + m.location().url)) errors.push(m.text()); });
  for (const path of pages) {
    const where = `${path} ${scheme} ${w}px`;
    errors.length = 0;
    await page.goto(`${origin}/${path}`); await page.waitForTimeout(250);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail(where, "page scrolls sideways");
    /* Wide children that escape their container (excluding intentional scrollers). */
    const wide = await page.evaluate(() => [...document.querySelectorAll("main *, footer *")].filter((el) => {
      if (el.closest(".rack__list, .has-js .service__panel, .lab__viewport, .clients, .clients__track, dialog, .toc, .contact__trap")) return false;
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
    const clash = await page.evaluate(() => [...document.querySelectorAll(".ledger li, .facts, .section__head, .lab__head")].flatMap((group) => {
      const boxes = [...group.children].filter((c) => c.getClientRects().length).map((c) => { const r = document.createRange(); r.selectNodeContents(c); return [c, r.getBoundingClientRect()]; });
      return boxes.flatMap(([a, p], i) => boxes.slice(i + 1).filter(([, q]) => p.width && q.width && p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1).map(([b]) => `${a.className || a.tagName} over ${b.className || b.tagName}`));
    }).slice(0, 2));
    if (clash.length) fail(where, "overlapping content: " + clash.join(", "));
    const thin = await page.evaluate(() => [...document.querySelectorAll(".prose, .chapter__text > p, .article-body > p")].filter((el) => el.getBoundingClientRect().width < Math.min(260, innerWidth * .6)).length);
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
  const count = await page.locator(".folder").count();
  for (let i = 0; i < count; i++) { await page.locator(".folder__link").nth(i).focus(); await page.waitForTimeout(80);
    if (!(await page.evaluate((n) => document.querySelectorAll(".folder")[n].classList.contains("is-active"), i))) fail(`rack ${w}px`, `folder ${i + 1} does not open on focus`); }
  const toggle = page.locator(".view-toggle");
  if (w < 768) {
    if (!await page.locator(".as-gallery .folder__art").first().isVisible()) fail("gallery", "missing mobile preview");
    await page.getByRole("button", { name: "Index", exact: true }).click();
  } else await toggle.click();
  if (!(await page.locator(".as-index .folder__art").first().isVisible())) fail(`rack ${w}px`, "missing index artwork");
  if (w < 768) await page.getByRole("button", { name: "Folders", exact: true }).click();
  else await toggle.click();
  if (!(await page.locator(".folder").last().evaluate(el => el.classList.contains("is-active")))) fail(`rack ${w}px`, "view switch lost active folder");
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
  if (!(await page.locator(".media-inspector__count").textContent()).startsWith("03")) fail("viewer", "arrow key does not advance");
  await page.keyboard.press("Escape");
  if (!(await page.evaluate(() => document.activeElement?.classList.contains("shot__inspect")))) fail("viewer", "focus not returned to the image");
  await page.context().close();
}

/* The view switch shares a line with the heading and must never touch it. */
for (const width of [768, 900, 1024, 1440]) for (const path of ["index", "work"]) {
  const page = await (await browser.newContext({ viewport: { width, height: 900 } })).newPage();
  await page.goto(`${origin}/${path}.html`);
  const touching = await page.evaluate(() => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("#selected-work-title, #archive-title"));
    const a = document.querySelector(".view-toggle").getBoundingClientRect();
    return [...range.getClientRects()].some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom);
  });
  if (touching) fail(`${path} at ${width}`, "the view switch covers the heading");
  await page.context().close();
}

/* Services expand in place without nested scrolling or duplicate headings. */
for (const [width, height] of [[1440, 900], [1024, 768], [390, 844], [320, 640]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${origin}/index.html`);
  const buttons = page.locator(".service__head button");
  await page.waitForSelector(".service__head button:enabled");
  await page.evaluate(() => document.fonts.ready);
  const offScale = await page.evaluate((mobile) => [...document.querySelectorAll("h1,h2,h3,p,.service__name,.folder__title,.btn,.pill")]
    .some((el) => {
      const size = parseFloat(getComputedStyle(el).fontSize);
      return mobile ? ![12, 14, 16, 18, 20, 24].includes(size) : size % 8 !== 0;
    }), width < 768);
  if (offScale) fail("typography", `non-grid size at ${width}px`);
  if (width < 768) {
    for (const [selector, expected] of [[".hero h1", 24], [".hero__intro", 14], [".service__name", 16], [".folder__category", 12]]) {
      const size = await page.locator(selector).first().evaluate(el => parseFloat(getComputedStyle(el).fontSize));
      if (size !== expected) fail("phone type", `${selector} at ${width}px: expected ${expected}, got ${size}`);
    }
  }
  const panels = page.locator(".service__panel:visible");
  const where = `services ${width}px`;
  if (await panels.count() !== 0) fail(where, "services must start collapsed");
  const centers = await page.locator(".clients__list img").evaluateAll(images => images.map(img => {
    const box = img.getBoundingClientRect();
    return box.top + box.height / 2;
  }));
  const rows = new Set(centers.map(Math.round)).size;
  if (rows !== (width >= 768 ? 1 : width === 320 ? 3 : 2)) fail(where, "unexpected logo rows");
  if (await page.locator(".service__title").count()) fail(where, "duplicate headings");
  for (let i = 0; i < await buttons.count(); i++) {
    const button = buttons.nth(i);
    await button.focus();
    if (await button.getAttribute("aria-expanded") !== "true") await button.press("Enter");
    if (await panels.count() !== 1 || await panels.first().getAttribute("id") !== await button.getAttribute("aria-controls")) fail(where, "wrong open panel");
    const expanded = await button.evaluate((el) => [el.offsetHeight, getComputedStyle(el).fontWeight]);
    if (expanded[1] !== "500") fail(where, "expected Medium on the open heading");
    const fits = await panels.first().evaluate((el) => {
      const rect = el.getBoundingClientRect(), link = el.querySelector("a").getBoundingClientRect();
      const head = document.querySelector("#what-i-do .section__head").getBoundingClientRect();
      return Math.abs(rect.left - head.left) < 2 && Math.abs(rect.right - head.right) < 2 &&
        link.bottom <= rect.bottom + 1 && link.right <= rect.right + 1 && el.scrollWidth <= el.clientWidth + 1;
    });
    if (!fits) fail(where, "panel or link outside margins");
    await button.press("Space");
    const collapsed = await button.evaluate((el) => [el.offsetHeight, getComputedStyle(el).fontWeight]);
    if (collapsed[1] !== "300" || collapsed[0] !== expanded[0]) fail(where, "collapsed label weight or height changed unexpectedly");
    if (await panels.count() || await button.getAttribute("aria-expanded") !== "false") fail(where, "panel failed to close");
  }
  await page.close();
}

/* Rack: the drawer is as tall as the screen and as wide as the page margins allow, and every folder that opens shows its title, idea and whole cover inside itself. */
for (const [w, h] of [[1440, 900], [1024, 768], [1920, 1080]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await page.goto(`${origin}/work.html`);
  const links = page.locator(".folder__link");
  for (let i = 0; i < await links.count(); i++) {
    await links.nth(i).focus(); await page.waitForTimeout(750);
    const bad = await page.evaluate((n) => {
      const list = document.querySelector(".rack__list"), box = list.getBoundingClientRect(), folder = list.children[n];
      const front = folder.querySelector(".folder__front").getBoundingClientRect(), out = [];
      const page = parseFloat(getComputedStyle(document.querySelector(".masthead")).paddingLeft);
      if (Math.abs(box.left - page) > 2 || Math.abs(document.body.clientWidth - box.right - page) > 2) out.push("drawer ignores the page margins");
      if (box.height < innerHeight - 1) out.push("drawer is shorter than the screen");
      const parts = [".folder__category", ".folder__title", ".folder__outcome", ".folder__facts", ".folder__art img"].map((s) => [s, folder.querySelector(s)?.getBoundingClientRect()]).filter(([, r]) => r?.width);
      for (const [s, r] of parts) if (r.left < front.left - 1 || r.right > front.right + 1 || r.top < front.top - 1 || r.bottom > front.bottom + 1) out.push(`${s} leaves the folder`);
      parts.forEach(([a, p], i) => parts.slice(i + 1).forEach(([b, q]) => { if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(`${a} over ${b}`); }));
      return out;
    }, i);
    if (bad.length) fail(`rack ${w}px folder ${i + 1}`, bad.join("; "));
  }
  await page.context().close();
}

/* Clip reveal: a page opens from a low strip, a project from the cover that was chosen, and nothing is left behind. */
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" })).newPage();
  await page.addInitScript(() => addEventListener("pagereveal", (event) => {
    if (!event.viewTransition) return;
    const root = document.documentElement;
    event.viewTransition.ready.then(() => {
      const open = document.getAnimations().find((a) => a.effect?.pseudoElement === "::view-transition-new(root)");
      window.__reveal = [open?.animationName, getComputedStyle(root).getPropertyValue("--box-top").trim()];
    });
    event.viewTransition.finished.then(() => setTimeout(() => { window.__left = root.style.getPropertyValue("--box-top") + (sessionStorage.getItem("portfolio-reveal-box") || ""); }, 50));
  }));
  await page.goto(`${origin}/work.html`);
  if (await page.evaluate(() => "PageRevealEvent" in window)) {
    await page.locator(".site-footer a[href='about.html']").click();
    await page.waitForURL("**/about.html"); await page.waitForFunction(() => window.__left !== undefined);
    const plain = await page.evaluate(() => window.__reveal);
    if (plain.join() !== "page-open,78%") fail("clip reveal", `an ordinary page opened with ${plain}`);
    await page.goto(`${origin}/work.html`); await page.waitForTimeout(400);
    await page.locator(".folder.is-active a").click();
    await page.waitForURL("**/work/tedx-rsu.html"); await page.waitForFunction(() => window.__left !== undefined);
    const [name, top] = await page.evaluate(() => window.__reveal), left = await page.evaluate(() => window.__left);
    if (name !== "page-open" || top === "78%") fail("clip reveal", `a project did not open from its cover: ${name} ${top}`);
    if (left) fail("clip reveal", `the box is left behind: ${left}`);
  }
  await page.context().close();
}

/* The Index lies under the page: links hold still while the page is cut back, and everything is restored on closing. */
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" })).newPage();
  await page.goto(`${origin}/about.html`);
  await page.evaluate(() => scrollTo({ top: 60, behavior: "instant" }));
  const first = () => page.locator(".index__links a").first().boundingBox();
  await page.click("[data-index-open]");
  await page.waitForTimeout(150); const early = await first();
  await page.waitForTimeout(800); const late = await first();
  if (!early || early.x !== late.x || early.y !== late.y) fail("reveal", "the links move while the page opens");
  const edge = await page.evaluate(() => [document.elementFromPoint(1000, 450)?.closest("dialog")?.id, getComputedStyle(document.body).clipPath]);
  if (edge[0] !== "site-index" || !edge[1].startsWith("inset(")) fail("reveal", `the page is not clipped: ${edge}`);
  await page.keyboard.press("Escape"); await page.waitForTimeout(1000);
  const left = await page.evaluate(() => [document.documentElement.dataset.index, getComputedStyle(document.body).clipPath, getComputedStyle(document.getElementById("site-index")).display].join());
  if (left !== ",none,none") fail("reveal", `closing leaves ${left}`);
  await page.context().close();
}

/* Without JavaScript the words, images and links are all still there. */
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })).newPage();
  await page.goto(`${origin}/index.html`);
  const folders = await page.locator(".folder a").all();
  if (folders.length < 4 || (await Promise.all(folders.map((link) => link.isVisible()))).includes(false)) fail("no JavaScript", "work is not reachable");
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

/* New experience: palette-consistent logos, uncropped project media, and pointer light.
   Native navigation is exercised without preventing the normal browser link. */
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, colorScheme: "dark", reducedMotion: "no-preference", hasTouch: w < 800 })).newPage();
  await page.goto(`${origin}/index.html`);
  await page.waitForFunction(() => document.documentElement.dataset.motion === "full");
  if (w >= 800) {
    await page.mouse.move(w * .3, h * .4);
    await page.waitForFunction(() => document.querySelector(".hero").style.getPropertyValue("--pointer-x"));
  }
  const folder = page.locator('a.folder__link[href="work/tedx-rsu.html"]');
  const active = () => page.locator(".rack .folder.is-active").evaluateAll(folders => folders.map(f => f.querySelector("a")?.getAttribute("href")));
  const initial = await active();
  if (initial.length !== 1 || initial[0] !== "work/tedx-rsu.html") fail(`media ${w}px`, "wrong initial active folder: " + JSON.stringify(initial));
  await folder.focus();
  const selected = await active();
  if (selected.length !== 1 || selected[0] !== "work/tedx-rsu.html") fail(`media ${w}px`, "focus did not retain exactly one active folder");
  await folder.scrollIntoViewIfNeeded();
  const uncropped = await folder.locator(".folder__art img").evaluate((img) => getComputedStyle(img).objectFit === "contain");
  if (!uncropped) fail(`media ${w}px`, "folder artwork is cropped");
  await folder.click();
  await page.waitForURL("**/work/tedx-rsu.html");
  await page.waitForFunction(() => document.querySelector(".cover__art")?.naturalWidth > 0);
  const cover = await page.locator(".cover__art").evaluate((img) => ({ aspect: img.clientWidth / img.clientHeight, natural: img.naturalWidth / img.naturalHeight }));
  if (!Number.isFinite(cover.natural) || Math.abs(cover.aspect - cover.natural) > .02) fail(`media ${w}px`, "cover no longer preserves its intrinsic proportions");
  await page.goBack();
  await page.locator(".home-clients").scrollIntoViewIfNeeded();
  const logo = await page.locator(".clients__list img").first().evaluate((img) => ({ actual: getComputedStyle(img).filter, expected: getComputedStyle(document.documentElement).getPropertyValue("--mark").trim() }));
  if (logo.actual.replace(/\s/g, "") !== logo.expected.replace(/\s/g, "")) fail(`client logos ${w}px`, `filter ${logo.actual}; intended ${logo.expected}`);
  await page.context().close();
}

/* Scannable routes and per-entry restoration, including a non-BFCache reload. */
for (const width of [390, 1024, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
  await page.goto(origin + "/index.html");
  await page.waitForSelector(width < 768 ? ".rack__views:visible" : ".view-toggle:visible");
  const where = `orientation ${width}px`;
  const logoNames = await page.locator(".clients__list img").evaluateAll(imgs => imgs.map(i => i.alt));
  if (!logoNames.length || new Set(logoNames).size !== logoNames.length) fail(where, "missing or repeated logos");
  if (await page.locator(".masthead__links a:visible, .masthead__cv:visible").count() !== (width >= 896 ? 4 : 0)) fail(where, "primary destinations");
  if (width >= 1024 && !await page.locator(".folder:not(.is-active) .folder__peek").first().isVisible()) fail(where, "missing category preview");
  if (width < 768) await page.getByRole("button", { name: "Index", exact: true }).click();
  else await page.locator(".view-toggle").click();
  await page.locator(".folder[data-slug=rivo] a").click();
  await page.waitForURL("**/work/rivo.html");
  await page.goBack();
  await page.reload();
  await page.waitForSelector(width < 768 ? ".rack__views:visible" : ".view-toggle:visible");
  if (!await page.locator(".as-index .folder.is-active[data-slug=rivo]").count()) fail(where, "lost view or project");
  await page.close();
}

/* Keep the project brief and work immediately accessible. */
for (const [w, h] of [[1440, 900], [390, 844], [320, 640]]) for (const scheme of ["light", "dark"]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: "reduce" })).newPage();
  await page.goto(`${origin}/index.html`);
  const hero = page.locator(".hero");
  if (await hero.locator("img, picture, video, .hero__work").count()) fail(`hero ${w}px ${scheme}`, "artwork must not appear in the hero");
  if (await hero.locator("a").count() !== 2 || await page.locator('.hero a[href="contact.html#contact"], .masthead a[href="contact.html#contact"]').count() !== 2 || !(await page.locator(".profile a[download]").isVisible())) fail(`hero ${w}px ${scheme}`, "missing project, work or profile CV action");
  const cue = hero.locator(".cue");
  await cue.focus();
  if (!(await cue.evaluate((element) => getComputedStyle(element).outlineStyle !== "none"))) fail(`hero ${w}px ${scheme}`, "hero action has no focus indicator");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => location.hash === "#selected-work");
  await page.goto(`${origin}/experiments.html`);
  await page.locator("[data-lab-viewport]").focus();
  await page.keyboard.press("End");
  await page.waitForFunction(() => document.querySelector("[data-lab-next]").getAttribute("aria-disabled") === "true");
  await page.keyboard.press("Home");
  await page.waitForFunction(() => document.querySelector("[data-lab-prev]").getAttribute("aria-disabled") === "true");
  await page.context().close();
}

/* A fresh document must register the matching artwork before pagereveal
   captures it. This also exercises the return path, not just normal navigation. */
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" })).newPage();
  await page.addInitScript(() => {
    addEventListener("pagereveal", (event) => {
      if (!event.viewTransition) return;
      event.viewTransition.ready.then(() => {
        window.__captureArtwork = [...document.querySelectorAll("img")].filter((image) => image.style.viewTransitionName).map((image) => image.style.viewTransitionName);
      }).catch(() => { window.__captureArtwork = []; });
    });
  });
  await page.goto(`${origin}/work.html`);
  const supported = await page.evaluate(() => "PageRevealEvent" in window && "navigation" in window);
  if (supported) {
    await page.locator(".folder.is-active a").click();
    await page.waitForURL("**/work/tedx-rsu.html");
    await page.waitForFunction(() => window.__captureArtwork);
    if (!(await page.evaluate(() => window.__captureArtwork.includes("art-tedx-rsu-campus-banner")))) fail("shared artwork", "the arriving case did not capture the selected cover");
    await page.goBack();
    await page.waitForFunction(() => window.__captureArtwork);
    if (!(await page.evaluate(() => window.__captureArtwork.includes("art-tedx-rsu-campus-banner")))) fail("shared artwork", "the returning archive did not capture the selected cover");
  }
  await page.context().close();
}

/* First-screen role. */
for (const scheme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(origin + "/about.html");
  await page.evaluate(() => document.fonts.ready);
  const role = await page.locator(".about-hero__role").boundingBox();
  if (!role || role.y < 0 || role.y + role.height > 900) fail(`About ${scheme}`, "role is outside the first viewport");
  await ctx.close();
}

/* Tab into a tucked masthead precisely where the chapter bar will become sticky.
   Check real geometry, contrast background and anchor clearance, not just CSS top. */
for (const scheme of ["light", "dark"]) for (const reducedMotion of ["no-preference", "reduce"]) for (const [w, h] of [[390, 844], [1440, 900]]) {
  const where = `masthead ${scheme} ${reducedMotion} ${w}px`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion });
  const page = await ctx.newPage();
  await page.goto(origin + "/work/rivo.html");
  await page.evaluate(() => document.fonts.ready);
  const toc = page.locator(".toc--bar");
  const naturalTop = await toc.evaluate(el => el.getBoundingClientRect().top + scrollY);
  await page.evaluate(y => scrollTo({top: y - 120, behavior: "instant"}), naturalTop);
  await page.waitForFunction(() => {
    const masthead = document.querySelector(".masthead");
    return masthead.classList.contains("is-tucked") && masthead.getBoundingClientRect().bottom <= 1;
  });
  await page.evaluate(y => scrollTo({top: y - 4, behavior: "instant"}), naturalTop);
  await page.waitForFunction(() => {
    const top = document.querySelector(".toc--bar").getBoundingClientRect().top;
    return top >= 0 && top <= 5;
  });
  await page.keyboard.press("Tab"); // Skip link.
  const tuckedBeforeFocus = await page.evaluate(() => {
    const masthead = document.querySelector(".masthead");
    return document.activeElement?.classList.contains("skip-link") && masthead.classList.contains("is-tucked") && masthead.getBoundingClientRect().bottom <= 1;
  });
  if (!tuckedBeforeFocus) fail(where, "masthead was not tucked just before keyboard focus");
  await page.keyboard.press("Tab"); // Masthead brand.
  const focused = await page.evaluate(() => {
    const brand = document.querySelector(".masthead__brand"), masthead = document.querySelector(".masthead");
    const bar = document.querySelector(".toc--bar");
    const b = brand.getBoundingClientRect(), m = masthead.getBoundingClientRect(), t = bar.getBoundingClientRect();
    return {
      brandFocused: document.activeElement === brand && brand.matches(":focus-visible"),
      mastheadVisible: Math.abs(m.top) <= 1 && b.top >= 0 && b.bottom <= m.bottom,
      barBelowMasthead: Math.abs(t.top - m.bottom) <= 1 && t.bottom <= innerHeight,
      paper: getComputedStyle(bar).backgroundColor === getComputedStyle(document.documentElement).backgroundColor,
    };
  });
  if (!focused.brandFocused || !focused.mastheadVisible) fail(where, "keyboard focus did not immediately reveal the tucked masthead");
  if (!focused.barBelowMasthead) fail(where, "sticky chapter bar is not directly below the masthead");
  if (!focused.paper) fail(where, "focused chapter bar is transparent or not the paper colour");

  const anchor = toc.locator("a").first();
  const href = await anchor.getAttribute("href");
  if (await anchor.isVisible()) await anchor.click();
  else await toc.locator("select").selectOption(href);
  await page.waitForFunction(hash => location.hash === hash, href);
  await page.waitForTimeout(650); // Allow the native smooth scroll and masthead transition to settle.
  const cleared = await page.evaluate(hash => {
    const target = document.getElementById(hash.slice(1))?.querySelector("h2");
    const masthead = document.querySelector(".masthead").getBoundingClientRect();
    const bar = document.querySelector(".toc--bar").getBoundingClientRect();
    const heading = target?.getBoundingClientRect();
    return heading && heading.top >= Math.max(masthead.bottom, bar.bottom) - 1 && heading.bottom <= innerHeight;
  }, href);
  if (!cleared) fail(where, "chapter anchor heading is hidden by navigation");
  await ctx.close();
}
} finally { try { await browser?.close(); } finally { await new Promise(resolve => server.close(resolve)); } }
if (failures.length) { console.error(`${failures.length} browser check failure(s):\n` + [...new Set(failures)].map((f) => " - " + f).join("\n")); process.exit(1); }
console.log("Browser checks passed: " + pages.length + " pages x 8 widths x 2 themes, keyboard, dialogs, form, rack, first paint, viewer, no JavaScript, motion.");
