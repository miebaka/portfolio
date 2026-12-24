/* Link-preview images, 1200 x 630, one per page: the page's own headline on its own gradient.
   Run after changing a headline, cover or palette: npm run build:social (needs Chrome and npm ci). */
import { mkdir } from "node:fs/promises";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { SITE } from "../data/site.js";
import { createRamp, css } from "../src/js/ramp.js";
import { esc } from "../src/lib.mjs";
import { sitePages, socialCard } from "../src/pages.mjs";

const uri = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const font = uri("assets/fonts/BDOGrotesk-Regular.woff2", "font/woff2");
const logo = uri("assets/images/miebaka-joshua-logo.svg", "image/svg+xml");
const optimized = readdirSync("assets/images/optimized");
const { pages } = sitePages();

const imageFor = (path) => {
  const project = SITE.projects.find((p) => path === `work/${p.slug}.html` || path === p.href);
  const stem = project?.cover ?? (path === "about.html" ? "miebaka-joshua-portrait" : "");
  const file = stem && optimized.find((f) => f === `${stem}-1080.jpg`);
  return file ? uri(`assets/images/optimized/${file}`, "image/jpeg") : "";
};

await mkdir("assets/images/social", { recursive: true });
const executablePath = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const page of pages) {
  const title = page.body("").match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>|[←→↗]/g, "").trim();
  const ramp = createRamp(page.ramp), image = imageFor(page.path);
  const size = image ? (title.length > 60 ? 58 : title.length > 34 ? 68 : 88) : 104;
  await tab.setContent(`<style>@font-face{font-family:B;src:url(${font})}*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;display:flex;color:#fff;font:${size}px/1.08 B;letter-spacing:-.02em;background:linear-gradient(120deg,${css(ramp.sample(0))},${css(ramp.sample(.3))})}
div{flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:64px}h1{font:inherit;text-wrap:balance;max-width:11em}
p{display:flex;align-items:center;gap:18px;font-size:28px;letter-spacing:0}p img{width:52px;filter:brightness(0) invert(1)}
.art{width:520px;height:630px;object-fit:cover}</style><div><h1>${title}</h1><p><img src="${logo}">${esc(SITE.name)}</p></div>${image ? `<img class="art" src="${image}">` : ""}`);
  await tab.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  await sharp(await tab.screenshot()).jpeg({ quality: 82, mozjpeg: true }).toFile(socialCard(page.path));
}
await browser.close();
console.log(`Wrote ${pages.length} social cards to assets/images/social/.`);
