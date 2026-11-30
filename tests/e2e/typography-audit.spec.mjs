import { test, expect } from "@playwright/test";
import { readdir } from "node:fs/promises";
import { navigation } from "../../data/navigation.js";

const routes = [
  ...navigation.routes.filter(route => route.includeIn.includes("build")).map(route => route.href),
  ...await Promise.all(["work", "essays"].map(async dir =>
    (await readdir(new URL("../../" + dir + "/", import.meta.url)))
      .filter(name => name.endsWith(".html")).map(name => dir + "/" + name)
  )).then(groups => groups.flat())
];
const widths = [320, 390, 768, 1024, 1440, 1920];
const typeRoles = ["label", "caption", "input", "body", "body-lg", "lead", "heading-sm", "heading-md", "heading-lg", "name", "record", "signature", "signature-vw", "signature-wide-vw", "inline-mark"];

async function inspect(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  return page.evaluate(roles => {
    const root = document.documentElement;
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
    document.body.append(probe);
    const sizes = roles.map(role => {
      probe.style.fontSize = "var(--type-" + role + ")";
      return parseFloat(getComputedStyle(probe).fontSize);
    });
    probe.remove();
    const problems = new Set();
    const checkedWeights = new Set();
    let count = 0;
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest("script,style,template,svg,canvas,[hidden],[inert],[aria-hidden=true],.sr-only,.visually-hidden")) continue;
      if (![...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim()) &&
          !el.matches("input:not([type=hidden]),textarea,select")) continue;
      if (!el.getClientRects().length) continue;
      const css = getComputedStyle(el);
      if (css.visibility !== "visible" || css.display === "none") continue;
      const family = css.fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, "");
      if (family === "Material Symbols Outlined" && el.matches(".material-symbols-outlined")) continue;
      count++;
      const label = el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().replace(/\s+/g, ".") : "") + ' "' + (el.textContent || el.getAttribute("placeholder") || "").trim().slice(0, 45) + '"';
      if (family !== "Overused Grotesk") problems.add(label + ": font-family " + family);
      if (!["400","600"].includes(css.fontWeight)) problems.add(label + ": font-weight " + css.fontWeight);
      else checkedWeights.add(css.fontWeight);
      const displayException = el.closest("#hero-title,.case-cover h1,.site-footer__signature");
      const semanticRelative = el.closest("sup,sub");
      if (!displayException && !semanticRelative && !sizes.some(size => Math.abs(size - parseFloat(css.fontSize)) < .1)) {
        problems.add(label + ": font-size " + css.fontSize + " outside current tokens");
      }
    }
    const loaded = [...document.fonts].filter(face => face.family.replace(/^["']|["']$/g, "") === "Overused Grotesk" && face.status === "loaded").map(face => face.weight);
    for (const weight of checkedWeights) if (!loaded.includes(weight)) problems.add("Overused Grotesk " + weight + " not loaded");
    const heading = document.querySelector("#hero-title");
    if (heading) {
      const type = el => {
        const css = getComputedStyle(el);
        return [css.fontFamily,css.fontSize,css.fontWeight,css.letterSpacing,css.lineHeight].join("|");
      };
      if ([...heading.querySelectorAll("span")].some(span => type(span) !== type(heading))) problems.add("Homepage wordmark typography mismatch");
    }
    return { count, problems: [...problems], overflow: Math.max(0, root.scrollWidth - root.clientWidth) };
  }, typeRoles);
}

for (const route of routes) {
  test("rendered typography audit: " + route, async ({ browser, baseURL }, testInfo) => {
    test.setTimeout(90000);
    const findings = [];
    let checked = 0;
    let configurations = 0;
    for (const colorScheme of ["light", "dark"]) {
      const context = await browser.newContext({baseURL, colorScheme, reducedMotion:"reduce", viewport:{width:390,height:900}});
      try {
        const page = await context.newPage();
        await page.goto("/" + route, {waitUntil:"domcontentloaded"});
        if (route === "index.html") await expect(page.locator(".page-loader")).not.toBeVisible();
        for (const width of widths) {
          await page.setViewportSize({width,height:900});
          const result = await inspect(page);
          configurations++;
          checked += result.count;
          if (result.problems.length || result.overflow > 1) findings.push({colorScheme,width,...result});
        }
        await page.setViewportSize({width:1440,height:900});
        await page.addStyleTag({content:"html {font-size:200% !important;}"});
        const result = await inspect(page);
        configurations++;
        checked += result.count;
        if (result.problems.length || result.overflow > 1) findings.push({colorScheme,width:1440,rootText:"200%",...result});
      } finally { await context.close(); }
    }
    const report = {route,configurations,checked,findings};
    console.log("TYPOGRAPHY_AUDIT " + JSON.stringify(report));
    await testInfo.attach("typography-audit", {body:JSON.stringify(report,null,2),contentType:"application/json"});
    expect(checked).toBeGreaterThan(0);
    // Audit only: report potential discrepancies without altering the design.
    // Relative typography and geometry findings require review before any fix.
  });
}
