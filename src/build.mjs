/* Static site generator. No dependencies: node src/build.mjs  ->  dist/ */
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../data/site.js";
import { navigation } from "../data/navigation.js";
import { assertValidContent } from "../scripts/validate-content.mjs";
import { contactServiceConfigured } from "../scripts/contact-config.mjs";
import { esc } from "./lib.mjs";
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
  .filter((p) => p.status === "published" && SITE.caseStudies[p.slug]?.status === "published" && !String(p.href || "").startsWith("essays/"))
  .map((p) => p.slug);
const pages = [home, work, about, processPage, contact, accessibility, privacy, notFound, experiments, essaysIndex,
  ...SITE.writing.filter((w) => w.href.startsWith("essays/")).map(essayPage), ...caseSlugs.map((slug) => casePage(slug))];

/* CSS: concatenated in a fixed order, comments and whitespace stripped. ----- */
const CSS = ["tokens", "base", "components", "pages"];
const minify = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{};,>])\s*/g, "$1").replace(/;}/g, "}").trim();
const css = minify((await Promise.all(CSS.map((n) => readFile(join(root, "src/styles", n + ".css"), "utf8")))).join("\n"));

/* Scripts: only modules main.js can reach are published. ------------------- */
const modules = new Map();
const collect = async (name) => {
  if (modules.has(name)) return;
  const source = await readFile(join(root, "src/js", name), "utf8");
  modules.set(name, source);
  for (const m of source.matchAll(/^import\s[^"']*["']\.\/([\w-]+\.js)["']/gm)) await collect(m[1]);
};
await collect("main.js");
const boot = await readFile(join(root, "src/js/boot.js"), "utf8");

/* Content-hashed URLs, so browsers may cache them for a year (vercel.json). */
const hash = (...parts) => { const h = createHash("sha256"); for (const p of parts) h.update(p).update("\0"); return h.digest("hex").slice(0, 10); };
const assets = {
  css: `styles/main.${hash(css)}.css`,
  js: `js/${hash(boot, ...[...modules].flat())}`,
  modules: [...modules.keys()],
};
const isFile = async (f) => (await stat(join(root, f)).catch(() => null))?.isFile();
/* Images keep their names, so a content stamp in the query makes a replaced one load at once. */
const stamps = new Map();
const stampOf = async (file) => {
  if (!stamps.has(file)) stamps.set(file, await readFile(join(root, file)).then((b) => hash(b), () => ""));
  return stamps.get(file);
};
const IMAGE = /(["\s,])((?:\.\.\/|\/)*)(assets\/(?:images|icons|experiments)\/[^"\s,?]+\.(?:avif|webp|jpe?g|png|gif|svg))(?=["\s,])/g;
async function stamp(path, doc) {
  for (const m of doc.matchAll(IMAGE)) await stampOf(decodeURIComponent(m[3]));
  return doc.replace(IMAGE, (all, before, up, file) => { const s = stamps.get(decodeURIComponent(file)); return s ? `${before}${up}${file}?v=${s}` : all; });
}
/* A card shows the page headline, so its alternative text is that headline. */
const cardAlt = (page) => `${page.body("").match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, "").trim().replace(/[.?!]?$/, ".")} ${SITE.name}, brand and visual designer.`;
const socialCard = (path) => `assets/images/social/${path.replace(/\.html$/, "").replaceAll("/", "-")}.jpg`;

/* Render ------------------------------------------------------------------ */
const html = new Map();
for (const page of pages) {
  const meta = META[page.path];
  if (!meta?.title || !meta.description) throw new Error(`${page.path} needs a title and description in src/content/meta.json.`);
  /* Structured data repeats the meta description so the two never drift. */
  const jsonld = meta.jsonld && (Array.isArray(meta.jsonld) ? meta.jsonld : [meta.jsonld]).map((n) => ["CreativeWork", "Article"].includes(n["@type"]) && meta.description ? { ...n, description: meta.description } : n);
  const card = socialCard(page.path);
  if (!(await isFile(card))) throw new Error(`${card} is missing. Run: npm run build:social`);
  let doc = shell({
    ...page, assets,
    title: meta.title, description: meta.description, image: card, imageAlt: cardAlt(page),
    type: page.type || meta.type || "website", jsonld, noindex: meta.robots === "noindex",
  });
  /* Do not advertise server delivery when deployment credentials are missing. */
  if (page.path === "contact.html" && process.env.VERCEL === "1" && !contactServiceConfigured(process.env)) {
    doc = doc.replace('<form class="form contact__form"', '<form class="form contact__form" data-contact-mode="email"')
      .replace(">Start the conversation</button>", ">Open email draft</button>")
      .replace("Prefer email? Use the address on this page.", "This form opens a draft in your email app. You still need to send it. Or use the address on this page.")
      .replace("The form keeps your message if sending fails.", "Your details are kept for this browser session.");
  }
  html.set(page.path, await stamp(page.path, doc));
}

/* Fail before touching dist/ if a page asks for an image that does not exist. */
const wanted = new Set();
for (const doc of html.values()) for (const m of doc.matchAll(/assets\/images\/optimized\/([a-z0-9_-]+\.(?:avif|webp|jpg|png))/gi)) wanted.add(m[1]);
const missing = [];
for (const f of wanted) if (!(await isFile(`assets/images/optimized/${f}`))) missing.push(f);
if (missing.length) { console.error(`Referenced images missing from assets/images/optimized:\n  ${missing.join("\n  ")}`); process.exit(1); }

/* Write ------------------------------------------------------------------- */
await rm(out, { recursive: true, force: true });
const put = async (file, data) => { await mkdir(dirname(join(out, file)), { recursive: true }); await writeFile(join(out, file), data); };
const copy = async (from, to = from) => { await mkdir(dirname(join(out, to)), { recursive: true }); await cp(join(root, from), join(out, to), { recursive: true }); };
for (const [path, doc] of html) await put(path, doc);
await put(assets.css, css);
await put(`${assets.js}/boot.js`, boot);
for (const [name, source] of modules) await put(`${assets.js}/${name}`, source);
await cp(join(root, "public"), out, { recursive: true });

const canonical = (path) => new URL(path === "index.html" ? "" : path, SITE.canonicalUrl).href;
const indexable = new Set([
  ...navigation.routes.filter((r) => r.includeIn.includes("sitemap")).map((r) => r.href),
  ...caseSlugs.filter((s) => SITE.caseStudies[s].status === "published").map((s) => `work/${s}.html`),
  ...SITE.writing.map((w) => w.href).filter((h) => h.startsWith("essays/")),
]);
await put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...indexable].map((p) => `  <url><loc>${canonical(p)}</loc></url>`).join("\n")}\n</urlset>\n`);

const essays = SITE.writing.filter((w) => w.href.startsWith("essays/"));
await put("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Essays by ${esc(SITE.name)}</title><link>${canonical("essays.html")}</link><description>Notes on the decisions that shape brands, culture and accessible design.</description><language>en</language>
<atom:link href="${canonical("feed.xml")}" rel="self" type="application/rss+xml"/>
${essays.map((w) => `<item><title>${esc(w.title)}</title><link>${canonical(w.href)}</link><guid>${canonical(w.href)}</guid><pubDate>${new Date(w.date).toUTCString()}</pubDate><description>${esc(w.summary)}</description></item>`).join("\n")}
</channel></rss>
`);

/* Assets: only what the generated pages and CSS reference. ------------------ */
await copy("assets/images/miebaka-joshua-logo.svg");
await copy("assets/images/clients");
await copy("assets/icons");
for (const path of html.keys()) await copy(socialCard(path));
for (const f of ["BDOGrotesk-Regular.woff2", "BDOGrotesk-Medium.woff2", "BDOGrotesk-OFL.txt"]) await copy(`assets/fonts/${f}`);
for (const e of await readdir(join(root, "assets/experiments")))
  if (e === "manifest.json" || /\.(?:avif|webp|jpe?g|png|gif)$/i.test(e)) await copy(`assets/experiments/${e}`);
for (const f of wanted) await copy(`assets/images/optimized/${f}`);

console.log(`Built ${html.size} pages, ${(css.length / 1024).toFixed(0)} KB CSS, ${wanted.size} referenced images -> dist/`);
