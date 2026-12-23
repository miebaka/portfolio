/* Reusable sections: services, clients marquee, experience ledger, writing list, picture sets. */
import { readdirSync } from "node:fs";
import { SITE } from "../../data/site.js";
import { esc, token, url, pad } from "../lib.mjs";
import { motif } from "./motifs.mjs";

export function services(items = SITE.capabilities) {
  return `<ul class="services plain">${items.map((s) => {
    const tags = String(s.outputs || "").split(",").map((v) => v.trim().replace(/^and\s+/i, "").replace(/\.$/, "")).filter(Boolean)
      .map((v) => v[0].toUpperCase() + v.slice(1)).slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("");
    return `<li class="service service--${token(s.id)}"><article>
<div class="service__top"><h3>${esc(s.title)}</h3>${motif(s.id)}</div>
<div class="service__bottom"><div><p>${esc(s.description)}</p><a href="${url(s.evidenceHref)}">Example: ${esc(s.evidenceLabel)}</a></div><p class="service__tags" aria-label="Typical deliverables">${tags}</p></div>
</article></li>`;
  }).join("")}</ul>`;
}

export function clients(items = SITE.clients) {
  const list = (hidden) => `<ul class="clients__list plain"${hidden ? ' aria-hidden="true"' : ' aria-label="Organisations I have worked with"'}>${items.map((c) =>
    `<li style="--optical:${Number.isFinite(c.optical) ? c.optical : 1}"><img src="${esc(c.logo)}" alt="${hidden ? "" : esc(c.name)}" width="${c.logoW}" height="${c.logoH}" loading="lazy" decoding="async"></li>`).join("")}</ul>`;
  return `<div class="clients"><div class="clients__track">${list(false)}${list(true)}</div><button class="clients__pause" type="button" aria-pressed="false" hidden>Pause logo scrolling</button></div>`;
}

const CASE_LINKS = { "Rivo Studio": "work/rivo.html" };
/* The first `shown` entries are open; the rest sit behind a native disclosure. */
export function ledger(entries = [], base = "", shown = entries.length) {
  const list = (items, from = 0) => `<ol class="ledger plain"${from ? ` start="${from + 1}"` : ""}>${items.map((e, k) => { const i = from + k;
    const href = CASE_LINKS[e.organisation];
    return `<li><span class="ledger__no" aria-hidden="true">${pad(i + 1)}</span><p class="ledger__period">${esc(e.period)}</p>
<div><h3>${href ? `<a href="${base}${href}">${esc(e.organisation)}</a>` : esc(e.organisation)}</h3><p class="ledger__role">${esc(e.role)}</p></div>
<p class="ledger__note">${esc(e.contribution)}</p></li>`;
  }).join("")}</ol>`;
  const rest = entries.slice(shown);
  return `<div class="ledgers">${list(entries.slice(0, shown))}${rest.length ? `<details class="more-roles"><summary>Show ${rest.length} earlier roles</summary>${list(rest, shown)}</details>` : ""}</div>`;
}

const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
export function writingList(items = SITE.writing, base = "") {
  return `<ul class="writing plain">${items.map((w) => `<li><a href="${base}${url(w.href)}">
${picture({ src: w.cover, alt: "", w: 540, h: 405, base, sizes: "(max-width: 48em) 7rem, 12rem"})}
<div><h3>${esc(w.title)}</h3><p class="writing__summary">${esc(w.summary)}</p></div>
<div class="writing__meta"><time datetime="${esc(w.date)}">${fmt(w.date)}</time><span>${esc(w.readingTime)}</span></div></a></li>`).join("")}</ul>`;
}

/* Optimised widths on disk: stem -> { avif: [540, ...], webp, jpg }. */
const LADDER = new Map();
for (const file of readdirSync(new URL("../../assets/images/optimized/", import.meta.url))) {
  const m = file.match(/^(.+)-(\d+)\.(avif|webp|jpg)$/);
  if (!m) continue;
  if (!LADDER.has(m[1])) LADDER.set(m[1], { avif: [], webp: [], jpg: [] });
  LADDER.get(m[1])[m[3]].push(Number(m[2]));
}
for (const set of LADDER.values()) for (const list of Object.values(set)) list.sort((a, b) => a - b);
export const hasPicture = (src) => Boolean(LADDER.get(src)?.jpg.length);
/* Responsive picture over the optimised avif/webp/jpg ladder. */
export function picture({ src, alt, w, h, base = "", sizes = "100vw", eager = false, className = "", style = "" }) {
  const have = LADDER.get(token(src));
  if (!have?.jpg.length) throw new Error(`No optimised images for "${src}". Register it in scripts/optimize-images.mjs and run: npm run optimize:images`);
  const stem = `${base}assets/images/optimized/${token(src)}`;
  const set = (ext) => have[ext].map((n) => `${stem}-${n}.${ext} ${n}w`).join(", ");
  const source = (ext) => (have[ext].length ? `<source type="image/${ext}" srcset="${set(ext)}" sizes="${sizes}">` : "");
  const fallback = have.jpg.filter((n) => n <= 1080).at(-1) ?? have.jpg[0];
  return `<picture>${source("avif")}${source("webp")}<img${className ? ` class="${className}"` : ""}${style ? ` style="${style}"` : ""} src="${stem}-${fallback}.jpg" srcset="${set("jpg")}" sizes="${sizes}" alt="${esc(alt)}"${w && h ? ` width="${w}" height="${h}"` : ""} loading="${eager ? "eager" : "lazy"}" decoding="async"${eager ? ' fetchpriority="high"' : ""}></picture>`;
}

/* Keep remote originals on their case pages. The print project uses a local title treatment. */
export function plates(projects, base = "") {
  const entry = (project, index) => {
    const { slug, title, cover, tagline } = project;
    const media = SITE.caseStudies[slug].media.find((item) => item.src === cover);
    const art = media.remoteSrc
      ? `<span class="plate__book" aria-hidden="true"><i>${esc(title)}</i></span>`
      : picture({ src: cover, alt: media.alt, w: media.w, h: media.h, base,
          sizes: `(max-width: 47.99em) 92vw, ${[0, 3].includes(index % 4) ? 56 : 43}vw`,
          eager: index === 0, style: `view-transition-name:art-${token(cover)}` });
    return `<a class="plate" href="${base}work/${token(slug)}.html" aria-labelledby="title-${token(slug)}" aria-describedby="summary-${token(slug)}">
${art}
<h3 id="title-${token(slug)}">${esc(title)}<span aria-hidden="true">↗</span></h3>
<p id="summary-${token(slug)}">${esc(tagline)}</p></a>`;
  };
  const rows = [];
  for (let i = 0; i < projects.length; i += 2) {
    rows.push(`<div class="plates__row">${projects.slice(i, i + 2).map((p, j) => entry(p, i + j)).join("")}</div>`);
  }
  return `<div class="plates">${rows.join("")}</div>`;
}
