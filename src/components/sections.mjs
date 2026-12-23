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
<div class="service__bottom"><div><p>${esc(s.description)}</p><a href="${url(s.evidenceHref)}">See the proof: ${esc(s.evidenceLabel)}</a></div><p class="service__tags" aria-label="Typical deliverables">${tags}</p></div>
</article></li>`;
  }).join("")}</ul>`;
}

export function clients(items = SITE.clients) {
  const list = (hidden) => `<ul class="clients__list plain"${hidden ? ' aria-hidden="true"' : ' aria-label="Organisations I have worked with"'}>${items.map((c) =>
    `<li style="--optical:${Number.isFinite(c.optical) ? c.optical : 1}"><img src="${esc(c.logo)}" alt="${hidden ? "" : esc(c.name)}" width="${c.logoW}" height="${c.logoH}" loading="lazy" decoding="async"></li>`).join("")}</ul>`;
  return `<div class="clients"><div class="clients__track">${list(false)}${list(true)}</div><button class="clients__pause" type="button" aria-pressed="false" hidden>Pause logo scrolling</button></div>`;
}

const CASE_LINKS = { "Rivo Studio": "work/rivo.html" };
export function ledger(entries = [], base = "") {
  return `<ol class="ledger plain">${entries.map((e, i) => {
    const href = CASE_LINKS[e.organisation];
    return `<li><span class="ledger__no" aria-hidden="true">${pad(i + 1)}</span><p class="ledger__period">${esc(e.period)}</p>
<div><h3>${href ? `<a href="${base}${href}">${esc(e.organisation)}</a>` : esc(e.organisation)}</h3><p class="ledger__role">${esc(e.role)}</p></div>
<p class="ledger__note">${esc(e.contribution)}</p></li>`;
  }).join("")}</ol>`;
}

const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
export function writingList(items = SITE.writing, base = "") {
  return `<ul class="writing plain">${items.map((w) => `<li><a href="${base}${url(w.href)}">
${picture({ src: w.cover, alt: "", w: 540, h: 405, base, sizes: "(max-width: 48em) 7rem, 12rem", widths: [540] })}
<div><h3>${esc(w.title)}</h3><p class="writing__summary">${esc(w.summary)}</p></div>
<div class="writing__meta"><time datetime="${esc(w.date)}">${fmt(w.date)}</time><span>${esc(w.readingTime)}</span></div></a></li>`).join("")}</ul>`;
}

const OPTIMIZED = new Set(readdirSync(new URL("../../assets/images/optimized/", import.meta.url)));
/* Responsive picture over the optimised avif/webp/jpg ladder. */
export function picture({ src, alt, w, h, base = "", sizes = "100vw", widths = [540, 810, 1080, 1440, 1920], eager = false, className = "", style = "" }) {
  const stem = `${base}assets/images/optimized/${token(src)}`;
  const have = (n, ext) => OPTIMIZED.has(`${token(src)}-${n}.${ext}`);
  const ws = widths.filter((n) => have(n, "webp") || have(n, "avif"));
  const jpgs = ws.filter((n) => have(n, "jpg"));
  if (!jpgs.length) return `<img src="${stem}-1080.jpg" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const fallback = jpgs.includes(1080) ? 1080 : jpgs.at(-1);
  const set = (ext) => ws.filter((n) => have(n, ext)).map((n) => `${stem}-${n}.${ext} ${n}w`).join(", ");
  return `<picture><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img${className ? ` class="${className}"` : ""}${style ? ` style="${style}"` : ""} src="${stem}-${fallback}.jpg" srcset="${set("jpg")}" sizes="${sizes}" alt="${esc(alt)}"${w && h ? ` width="${w}" height="${h}"` : ""} loading="${eager ? "eager" : "lazy"}" decoding="async"${eager ? ' fetchpriority="high"' : ""}></picture>`;
}

/* Real project images in justified rows: each keeps its proportions and every row ends flush.
   The label says when an image is a visualisation or a proposal. */
export function plates(rows, base = "") {
  const figure = ([slug, src, label]) => {
    const media = SITE.caseStudies[slug].media.find((m) => m.src === src);
    const project = SITE.projects.find((p) => p.slug === slug);
    const ratio = (media.w / media.h).toFixed(4);
    return `<a class="plate${ratio < 1 ? " plate--tall" : ""}" href="${base}work/${token(slug)}.html" style="--ar:${ratio}">${picture({ src, alt: media.alt, w: media.w, h: media.h, base, sizes: `(max-width: 48em) ${ratio < 1 ? 50 : 100}vw, 60vw` })}<span class="plate__label"><b>${esc(project.title)}</b> ${esc(label)}</span></a>`;
  };
  return `<div class="plates">${rows.map((row) => `<div class="plates__row">${row.map(figure).join("")}</div>`).join("")}</div>`;
}
