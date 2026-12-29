/* Reusable sections: services, clients marquee, experience ledger, writing list, picture sets. */
import { readdirSync } from "node:fs";
import { SITE } from "../../data/site.js";
import { esc, token, url } from "../lib.mjs";

/* The picture on each service comes from the case study its link opens, so the claim and the proof match. */
const caseImage = (src) => Object.values(SITE.caseStudies).flatMap((study) => study.media || []).find((m) => m.src === src);

export function services(items = SITE.capabilities) {
  return `<ul class="services plain">${items.map((s) => {
    const proof = caseImage(s.evidenceImage);
    return `<li class="service"><article>
<h3>${esc(s.title)}</h3>
<div class="service__copy"><p>${esc(s.description)}</p><p class="service__outputs">${esc(s.outputs)}</p><a href="${url(s.evidenceHref)}">See the ${esc(s.evidenceLabel)}</a></div>
${proof ? picture({ src: proof.src, alt: proof.alt || proof.label, w: proof.w, h: proof.h, sizes: "(min-width: 56em) 33vw, 100vw", widths: [540, 810, 1080] }) : ""}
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
  return `<ol class="ledger plain">${entries.map((e) => {
    const href = CASE_LINKS[e.organisation];
    return `<li><p class="ledger__period">${esc(e.period)}</p>
<div><h3>${href ? `<a href="${base}${href}">${esc(e.organisation)}</a>` : esc(e.organisation)}</h3><p class="ledger__role">${esc(e.role)}</p></div>
${e.contribution ? `<p class="ledger__note">${esc(e.contribution)}</p>` : ""}</li>`;
  }).join("")}</ol>`;
}

const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
/* Heights of the essay covers at 1080 wide, so the page keeps their space while they load. */
const COVER_HEIGHT = { "swoosh-dream-crazy": 608, "disability-flying-stars": 684 };
export function writingList(items = SITE.writing, base = "") {
  return `<ul class="writing plain">${items.map((w) => `<li><a href="${base}${url(w.href)}">
${picture({ src: w.cover, alt: "", w: 1080, h: COVER_HEIGHT[w.cover], base, sizes: "(max-width: 56em) 100vw, 50vw" })}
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

