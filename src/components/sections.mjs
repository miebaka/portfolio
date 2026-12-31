/* Reusable sections: services, clients marquee, experience ledger, writing list, picture sets. */
import { readdirSync } from "node:fs";
import { SITE } from "../../data/site.js";
import { esc, token, url, icon } from "../lib.mjs";

/* The picture on each service comes from the case study its link opens, so the claim and the proof match. */
const caseImage = (src) => Object.values(SITE.caseStudies).flatMap((study) => study.media || []).find((m) => m.src === src);

/* Services accordion. Without JavaScript every panel is open; src/js/services.js allows at most one open at a time. */
export function services(items = SITE.capabilities) {
  return `<ol class="services plain">${items.map((s, i) => {
    const proof = caseImage(s.evidenceImage), id = `service-${token(s.id)}`;
    return `<li class="service">
<h3 class="service__head"><button disabled type="button" id="${id}-t" aria-expanded="true" aria-controls="${id}"><span class="service__number" aria-hidden="true">${i + 1}</span><span class="service__name"><span>${esc(s.title)}</span><span aria-hidden="true">${esc(s.title)}</span></span></button></h3>
<div class="service__panel" id="${id}" role="region" aria-labelledby="${id}-t"><div class="service__page">
<div class="service__copy"><p class="service__lead">${esc(s.description)}</p><dl><div><dt>Deliverables</dt><dd>${esc(s.outputs)}</dd></div><div><dt>Good fit</dt><dd>${esc(s.fit)}</dd></div></dl><a class="pill" href="${url(s.evidenceHref)}">See the ${esc(s.evidenceLabel)} <span class="direction" aria-hidden="true">${icon("forward")}</span></a></div>
${proof ? `<div class="service__art">${picture({ src: proof.src, alt: proof.alt || proof.label, w: proof.w, h: proof.h, sizes: "(min-width: 64em) 45vw, 100vw", widths: [540, 810, 1080, 1440] })}</div>` : ""}
</div></div></li>`;
  }).join("")}</ol>`;
}

const roles = new Map([
  ["Anakle", "Anakle"], ["Celebration Church", "Celebration Church International"],
  ["Grey Finance", "Grey (YC W22)"], ["Rise", "Rise"],
  ["Riv-TechCreek", "TechCreek"], ["WellaHealth Technologies", "Wellahealth"]
]);
const roleId = name => "role-" + token(name).toLowerCase();

export function clients(items = SITE.clients) {
  return `<div class="clients wrap"><ul class="clients__list plain" aria-label="Organisations I have worked with">${items.map((c) =>
    `<li style="--optical:${Number.isFinite(c.optical) ? c.optical : 1}"><a href="about.html#${roleId(roles.get(c.name))}" aria-label="My role at ${esc(c.name)}"><img src="${esc(c.logo)}" alt="${esc(c.name)}" width="${c.logoW}" height="${c.logoH}" loading="lazy" decoding="async">${icon("diagonal")}</a></li>`).join("")}</ul></div>`;
}

const highlight = (text) => esc(text).replace(/six marketing teams|forty-plus assets monthly|Led four designers|winning pitches|multi-market campaigns/g, (phrase) => `<strong>${phrase}</strong>`);

const CASE_LINKS = { "Rivo Studio": "work/rivo.html" };
export function ledger(entries = [], base = "") {
  return `<ol class="ledger plain">${entries.map((e) => {
    const href = CASE_LINKS[e.organisation];
    return `<li id="${roleId(e.organisation)}"><p class="ledger__period">${esc(e.period)}</p>
<div><h3>${href ? `<a href="${base}${href}">${esc(e.organisation)}</a>` : esc(e.organisation)}</h3><p class="ledger__role">${esc(e.role)}</p></div>
${e.contribution ? `<p class="ledger__note">${highlight(e.contribution)}</p>` : ""}</li>`;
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
  const formats = ["avif", "webp", "jpg"];
  const available = (ext) => widths.filter((n) => have(n, ext));
  const fallback = [...formats].reverse().find((ext) => available(ext).length);
  if (!fallback) throw new Error(`No responsive image for ${src}`);
  const fallbackWidths = available(fallback);
  const width = fallbackWidths.includes(1080) ? 1080 : fallback === "jpg" ? fallbackWidths.at(-1) : fallbackWidths[0];
  const set = (ext) => available(ext).map((n) => `${stem}-${n}.${ext} ${n}w`).join(", ");
  const sources = formats.slice(0, formats.indexOf(fallback)).filter((ext) => available(ext).length)
    .map((ext) => `<source type="image/${ext}" srcset="${set(ext)}" sizes="${sizes}">`).join("");
  return `<picture>${sources}<img${className ? ` class="${className}"` : ""}${style ? ` style="${style}"` : ""} src="${stem}-${width}.${fallback}" srcset="${set(fallback)}" sizes="${sizes}" alt="${esc(alt)}"${w && h ? ` width="${w}" height="${h}"` : ""} loading="${eager ? "eager" : "lazy"}" decoding="async"${eager ? ' fetchpriority="high"' : ""}></picture>`;
}
