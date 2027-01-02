/* Page shell: head, masthead, Index dialog, footer. Every page is rendered through shell(). */
import { navigation } from "../data/navigation.js";
import { siteConfig as site } from "../data/site-config.js";
import { esc, url, pad, icon } from "./lib.mjs";
import { firstPaint, HOUSE } from "./js/ramp.js";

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
<meta name="theme-color" media="(prefers-color-scheme: light)" content="${ramp?.[0] || HOUSE[0]}"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="${ramp?.[5] || HOUSE[5]}">
<link rel="icon" href="/assets/icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<link rel="manifest" href="${base}manifest.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Essays by ${esc(site.name)}" href="/feed.xml">
<link rel="preload" as="style" href="${base}${assets.css}">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/BDOGrotesk-Light.woff2?v=20261229" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/BDOGrotesk-Medium.woff2?v=20261229" crossorigin>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n` : ""}<script src="${base}${assets.js}/boot.js"></script>
<link rel="stylesheet" href="${base}${assets.css}">
${assets.modules.map((m) => `<link rel="modulepreload" href="${base}${assets.js}/${m}">`).join("\n")}`;
}

/* Icon-only: an accessible toggle adds no visible authored copy. */
const soundToggle = () => `<button class="sound-toggle" type="button" data-sound-toggle aria-label="Interaction sounds" aria-pressed="false" hidden title="Enable interaction sounds"><svg aria-hidden="true" focusable="false" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path class="sound-toggle__waves" d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path class="sound-toggle__mute" d="m16 10 5 5m0-5-5 5"/></svg></button>`;

const primary = navigation.index.filter(({key}) => ["work", "about", "contact"].includes(key));
function masthead(base, key) {
  const cv = `${site.cv?.href ? `<a class="masthead__cv" href="${base}${url(site.cv.href)}" download>${esc(site.cv.label)} <span aria-hidden="true">${icon("download")}</span></a>` : ""}`;
  const links = primary.map((r) => key === "home" && r.key === "contact" ? cv : `<a href="${base}${r.href}"${r.key === key ? ' aria-current="page"' : ""}>${esc(r.label)}</a>`).join("");
  return `<header class="masthead"><div class="masthead__pill">
<a class="masthead__brand" href="${base}index.html" aria-label="${esc(site.name)}, home"><img src="${base}assets/images/miebaka-joshua-logo.svg" alt="" width="40" height="40"></a>
<nav class="masthead__links" aria-label="Primary">${links}</nav>
<div class="masthead__end">${key === "home" ? `<a class="btn masthead__project" href="${base}contact.html#contact">Start a project</a>` : cv}${soundToggle()}<button class="masthead__menu" type="button" data-index-open aria-haspopup="dialog" aria-controls="site-index" aria-expanded="false" aria-label="Open menu"><span class="index-icon" aria-hidden="true"></span></button></div>
</div></header>`;
}

/* Offered in the Index (small screens) and the footer (every screen). */
const captionSetting = '<label class="caption-setting"><input type="checkbox" data-caption-toggle> Larger captions</label>';
const motion = () => `<fieldset class="motion"><legend>Motion</legend><div role="group"><button type="button" data-motion="system" aria-pressed="true">Follow device</button><button type="button" data-motion="full" aria-pressed="false">Full</button><button type="button" data-motion="reduce" aria-pressed="false">Reduce</button></div></fieldset>`;

function indexDialog(base, key, main) {
  const items = [...primary, ...navigation.index.filter((r) => !primary.includes(r))].map((r, i) =>
    `<a class="${primary.includes(r) ? "primary" : "secondary"}" href="${base}${r.href}"${r.key === key ? ' aria-current="page"' : ""}><span aria-hidden="true">${pad(i + 1)}</span>${esc(r.label)}</a>`).join("");
  const cv = site.cv?.href
    ? `<a class="index__cv" href="${base}${url(site.cv.href)}" download>${esc(site.cv.label)} <span aria-hidden="true">${icon("download")}</span></a>`
    : `<a class="index__cv" href="mailto:${esc(site.email)}?subject=CV%20request">Request my CV</a>`;
  return `<dialog class="index" id="site-index" aria-labelledby="index-title">
<div class="index__bar"><h2 id="index-title">Index</h2><button type="button" data-index-close>Close <span aria-hidden="true">${icon("close")}</span></button></div>
<nav class="index__links" aria-label="All pages">${items}</nav>
<div class="index__aside">${cv}
${motion()}${main.includes("<figcaption") ? captionSetting : ""}${soundToggle()}</div>
</dialog>`;
}

/* Home closes with its own call and Contact is the call, so their footers do not repeat it. */
const ASKS = new Set(["index.html", "contact.html"]);

function footer(base, { path, hasContactAction }, main) {
  const ask = !hasContactAction && !ASKS.has(path);
  const explore = navigation.footer.map((r) => `<a href="${base}${r.href}"${path === r.href ? ' aria-current="page"' : ""}>${esc(r.label)}</a>`).join("");
  const elsewhere = site.socials.filter((s) => external.has(s.label)).map((s) =>
    `<a href="${url(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}, external site">${esc(s.label)} ${icon("diagonal")}</a>`).join("");
  return `<footer class="site-footer${ask ? "" : " site-footer--quiet"}"><div class="wrap">
${ask ? `<div class="site-footer__lead"><h2>Let’s make your next good idea work</h2><a class="arrow-link" href="mailto:${esc(site.email)}?subject=Let%27s%20work%20together">Start a conversation <span aria-hidden="true">${icon("diagonal")}</span></a></div>
` : ""}<nav class="site-footer__links" aria-label="Footer"><div>${explore}</div><div>${elsewhere}</div></nav>
<div class="site-footer__bottom"><p>Lagos, Nigeria · Available worldwide</p>${motion()}${main.includes("<figcaption") ? captionSetting : ""}${soundToggle()}<p>© ${new Date().getFullYear()} ${esc(site.name)}</p></div>
</div></footer>`;
}

/* page = { path, key, title, description, body, bodyClass, scripts, ... } */
export function shell(page) {
  const depth = page.path.split("/").length - 1;
  const base = page.base ?? "../".repeat(depth);
  const main = page.body(base, { emailOnly: page.emailOnly });
  return `<!DOCTYPE html>
<html lang="en" class="no-js" data-paint-light="${firstPaint(page.ramp, false)}" data-paint-dark="${firstPaint(page.ramp, true)}"${page.ramp ? ` style="--case-deep:${page.ramp[0]};--case-pale:${page.ramp[5]}"` : ""}>
<head>
${head({ ...page, base })}
${page.path === "index.html" ? '<meta name="google-site-verification" content="iQUBYUSzowy4g0XS_Ol2rflC8hdX6jlZ83Y3qSckq5c" />' : ""}
</head>
<body data-page="${page.key}"${page.ramp ? ` data-colors="${page.ramp.join(" ")}"` : ""}${page.bodyClass ? ` class="${page.bodyClass}"` : ""}>
<a class="skip-link" href="#main">Skip to content</a>
${masthead(base, page.key)}
<main id="main" tabindex="-1">
${main}
</main>
${footer(base, page, main)}
${indexDialog(base, page.key, main)}
<script type="module" src="${base}${page.assets.js}/main.js"></script>
</body>
</html>
`;
}
