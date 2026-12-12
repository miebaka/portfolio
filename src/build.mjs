/* Static site generator. No dependencies: node src/build.mjs  ->  dist/ */
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../data/site.js";
import { navigation } from "../data/navigation.js";
import { assertValidContent } from "../scripts/validate-content.mjs";
import { contactServiceConfigured } from "../scripts/contact-config.mjs";
import { shell } from "./layout.mjs";
import home from "./pages/home.mjs";
import work from "./pages/work.mjs";
import about from "./pages/about.mjs";
import { process as processPage, contact, accessibility, privacy, notFound } from "./pages/info.mjs";
import { essaysIndex, essayPage } from "./pages/essays.mjs";
import experiments from "./pages/experiments.mjs";
import { casePage } from "./pages/case.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
const META = JSON.parse(await readFile(join(root, "src/content/meta.json"), "utf8"));
assertValidContent();

const caseSlugs = SITE.projects
  .filter((p) => p.status !== "private" && SITE.caseStudies[p.slug] && !String(p.href || "").startsWith("essays/"))
  .map((p) => p.slug);
const pages = [home, work, about, processPage, contact, accessibility, privacy, notFound, experiments, essaysIndex,
  ...SITE.writing.filter((w) => w.href.startsWith("essays/")).map(essayPage), ...caseSlugs.map(casePage)];

/* Render ------------------------------------------------------------------ */
const html = new Map();
for (const page of pages) {
  const meta = META[page.path] || {};
  /* Structured data repeats the meta description so the two never drift. */
  const jsonld = meta.jsonld && (Array.isArray(meta.jsonld) ? meta.jsonld : [meta.jsonld]).map((n) => ["CreativeWork", "Article"].includes(n["@type"]) && meta.description ? { ...n, description: meta.description } : n);
  let doc = shell({
    ...page,
    title: meta.title, description: meta.description, image: meta.image || undefined, imageAlt: meta.imageAlt || undefined,
    type: page.type || meta.type || "website", jsonld, noindex: meta.robots === "noindex",
  });
  /* Do not advertise server delivery when deployment credentials are missing. */
  if (page.path === "contact.html" && process.env.VERCEL === "1" && !contactServiceConfigured(process.env)) {
    doc = doc.replace('<form class="form contact__form"', '<form class="form contact__form" data-contact-mode="email"')
      .replace(">Start the conversation</button>", ">Open email draft</button>")
      .replace("Prefer email? Use the address beside this form.", "This form opens a draft in your email app. You still need to send it. Or use the address beside this form.")
      .replace("The form will retain your message if sending fails.", "Your details stay here until you leave the page.");
  }
  html.set(page.path, doc);
}

/* CSS: concatenated in a fixed order, comments and whitespace stripped. ----- */
const CSS = ["tokens", "base", "components", "pages"];
const minify = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{};,>])\s*/g, "$1").replace(/;}/g, "}").trim();
const css = minify((await Promise.all(CSS.map((n) => readFile(join(root, "src/styles", n + ".css"), "utf8")))).join("\n"));

/* Write ------------------------------------------------------------------- */
await rm(out, { recursive: true, force: true });
const put = async (file, data) => { await mkdir(dirname(join(out, file)), { recursive: true }); await writeFile(join(out, file), data); };
const copy = async (from, to = from) => { await mkdir(dirname(join(out, to)), { recursive: true }); await cp(join(root, from), join(out, to), { recursive: true }); };
for (const [path, doc] of html) await put(path, doc);
await put("styles/main.css", css);
await copy("src/js", "js");
await cp(join(root, "public"), out, { recursive: true });

const canonical = (path) => new URL(path === "index.html" ? "" : path, SITE.canonicalUrl).href;
const indexable = new Set([
  ...navigation.routes.filter((r) => r.includeIn.includes("sitemap")).map((r) => r.href),
  ...caseSlugs.filter((s) => SITE.caseStudies[s].status === "published").map((s) => `work/${s}.html`),
  ...SITE.writing.map((w) => w.href).filter((h) => h.startsWith("essays/")),
]);
await put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...indexable].map((p) => `  <url><loc>${canonical(p)}</loc></url>`).join("\n")}\n</urlset>\n`);

/* Assets: only what the generated pages and CSS reference. ------------------ */
for (const f of ["miebaka-joshua-logo.svg", "miebaka-joshua-script-name.svg"]) await copy(`assets/images/${f}`);
await copy("assets/images/clients");
for (const f of ["OverusedGrotesk-Regular.otf", "OverusedGrotesk-SemiBold.otf", "OverusedGrotesk-LICENSE.txt"]) await copy(`assets/fonts/${f}`);
for (const e of await readdir(join(root, "assets/experiments")))
  if (e === "manifest.json" || /\.(?:avif|webp|jpe?g|png|gif)$/i.test(e)) await copy(`assets/experiments/${e}`);
const wanted = new Set();
for (const doc of html.values()) for (const m of doc.matchAll(/assets\/images\/optimized\/([a-z0-9_-]+\.(?:avif|webp|jpg|png))/gi)) wanted.add(m[1]);
for (const p of SITE.projects.filter((p) => p.cover)) for (const w of [540, 810, 1080]) for (const x of ["avif", "webp", "jpg"]) wanted.add(`${p.cover}-${w}.${x}`);
let missing = 0;
for (const f of wanted) {
  if (!(await stat(join(root, "assets/images/optimized", f)).catch(() => null))?.isFile()) { if (!/-(?:avif|webp)$/.test(f)) missing++; continue; }
  await copy(`assets/images/optimized/${f}`);
}
if (missing) console.warn(`${missing} referenced image variants are not in assets/images/optimized`);

console.log(`Built ${html.size} pages, ${(css.length / 1024).toFixed(0)} KB CSS, ${wanted.size} image variants -> dist/`);
