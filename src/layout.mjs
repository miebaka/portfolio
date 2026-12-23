/* Page shell: head, masthead, Index dialog, footer. Every page is rendered through shell(). */
import { navigation } from "../data/navigation.js";
import { siteConfig as site } from "../data/site-config.js";
import { esc, url, pad } from "./lib.mjs";
import { firstPaint } from "./js/ramp.js";

const ORIGIN = site.canonicalUrl;
const abs = (path) => new URL(path === "index.html" ? "" : path, ORIGIN).href;
const external = new Set(["Behance", "LinkedIn", "Instagram", "X"]);

function head({ ramp, title, description, path, image = "assets/images/optimized/rivo-in-use-1080.jpg", imageAlt = "Rivo Studio identity system, work by Miebaka Joshua", type = "website", jsonld, noindex, base, assets }) {
  const canonical = abs(path);
  const img = new URL(image, ORIGIN).href;
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ""}<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="${type}"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="${esc(site.name)}"><meta property="og:locale" content="en_US"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${img}"><meta name="twitter:image:alt" content="${esc(imageAlt)}">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="${ramp?.[0] || "#240000"}"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="${ramp?.[5] || "#FCF8F9"}">
<link rel="icon" href="/assets/icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<link rel="manifest" href="${base}manifest.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Essays by ${esc(site.name)}" href="/feed.xml">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/BDOGrotesk-Regular.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/BDOGrotesk-Medium.woff2" crossorigin>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n` : ""}<script src="${base}${assets.js}/boot.js"></script>
<link rel="stylesheet" href="${base}${assets.css}">
${assets.modules.map((m) => `<link rel="modulepreload" href="${base}${assets.js}/${m}">`).join("\n")}`;
}

function masthead(base, key) {
  const links = navigation.primary.filter((r) => r.key !== "contact").map((r) =>
    `<a href="${base}${r.href}"${r.key === key ? ' aria-current="page"' : ""}>${esc(r.label)}</a>`).join("");
  return `<header class="masthead">
<a class="masthead__brand" href="${base}index.html" aria-label="${esc(site.name)}, home"><img src="${base}assets/images/miebaka-joshua-logo.svg" alt="" width="40" height="40"><span>${esc(site.name)}</span></a>
<nav class="masthead__links" aria-label="Primary">${links}</nav>
<div class="masthead__end"><button class="masthead__menu" type="button" data-index-open aria-haspopup="dialog">Index</button><a class="masthead__talk" href="${base}contact.html"${key === "contact" ? ' aria-current="page"' : ""}>Let’s talk</a></div>
</header>`;
}

/* Offered in the Index (small screens) and the footer (every screen). */
const motion = () => `<fieldset class="motion"><legend>Motion</legend><div role="group"><button type="button" data-motion="system" aria-pressed="true">Follow device</button><button type="button" data-motion="full" aria-pressed="false">Full</button><button type="button" data-motion="reduce" aria-pressed="false">Reduce</button></div></fieldset>`;

/* A download once data/site-config.js has a CV file, a request until then. */
export const cvLink = (base, className = "link") => site.cv?.href
  ? `<a class="${className}" href="${base}${url(site.cv.href)}" download>${esc(site.cv.label)}</a>`
  : `<a class="${className}" href="mailto:${esc(site.email)}?subject=CV%20request">Request my CV</a>`;

function indexDialog(base, key) {
  const items = navigation.index.map((r, i) =>
    `<a href="${base}${r.href}"${r.key === key ? ' aria-current="page"' : ""}><span aria-hidden="true">${pad(i + 1)}</span>${esc(r.label)}</a>`).join("");
  return `<dialog class="index" id="site-index" aria-labelledby="index-title">
<div class="index__bar"><h2 id="index-title">Index</h2><button type="button" data-index-close>Close <span aria-hidden="true">×</span></button></div>
<nav class="index__links" aria-label="All pages">${items}</nav>
<div class="index__aside"><a class="btn" href="${base}contact.html">Let’s talk</a>${cvLink(base, "index__cv")}
${motion()}</div>
</dialog>`;
}

function footer(base, path) {
  /* Home and Contact already end on their own invitation. */
  const lead = ["index.html", "contact.html"].includes(path) ? "" : `<h2>Let’s talk about your next project.</h2><a class="arrow-link" href="${base}contact.html">Start a conversation <span aria-hidden="true">↗</span></a>`;
  const explore = navigation.footer.map((r) => `<a href="${base}${r.href}"${path === r.href ? ' aria-current="page"' : ""}>${esc(r.label)}</a>`).join("");
  const elsewhere = site.socials.filter((s) => external.has(s.label)).map((s) =>
    `<a href="${url(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}, external site">${esc(s.label)}</a>`).join("");
  return `<footer class="site-footer"><div class="wrap">
<div class="site-footer__lead">${lead}<p class="site-footer__direct"><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p><p>${cvLink(base, "site-footer__cv")}</p></div>
<nav class="site-footer__links" aria-label="Footer"><div>${explore}</div><div>${elsewhere}</div></nav>
<div class="site-footer__bottom"><p>Lagos, Nigeria · Available worldwide</p>${motion()}<p>© ${new Date().getFullYear()} ${esc(site.name)}</p></div>
</div></footer>`;
}

/* page = { path, key, title, description, body, bodyClass, scripts, ... } */
export function shell(page) {
  const depth = page.path.split("/").length - 1;
  const base = page.base ?? "../".repeat(depth);
  const main = page.body(base);
  return `<!DOCTYPE html>
<html lang="en" class="no-js" data-paint-light="${firstPaint(page.ramp, false)}" data-paint-dark="${firstPaint(page.ramp, true)}">
<head>
${head({ ...page, base })}
</head>
<body data-page="${page.key}"${page.ramp ? ` data-colors="${page.ramp.join(" ")}" style="--case-deep:${page.ramp[0]};--case-pale:${page.ramp[5]}"` : ""}${page.bodyClass ? ` class="${page.bodyClass}"` : ""}>
<a class="skip-link" href="#main">Skip to content</a>
${masthead(base, page.key)}
<main id="main">
${main}
</main>
${footer(base, page.path)}
${indexDialog(base, page.key)}
<script type="module" src="${base}${page.assets.js}/main.js"></script>
</body>
</html>
`;
}
