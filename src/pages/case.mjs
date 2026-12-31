/* Case study template: cover, facts, chapter rail, chapters with their images, next project. */
import { SITE } from "../../data/site.js";
import { esc, token, url, pad, icon } from "../lib.mjs";
import { picture } from "../components/sections.mjs";
// Each ramp includes the project's original cover tone.
export const ramps = {
  "tedx-rsu": ["#4b1742", "#6e2962", "#913780", "#e3acda", "#f6e5f4", "#fcf8fc"],
  rivo: ["#000041", "#102580", "#2948b5", "#afbef8", "#e7ecff", "#f8f9ff"],
  chopbox: ["#381303", "#82300a", "#c2531c", "#ffc28f", "#ffebdc", "#fff9f4"],
  "kiki-joshua-notepad": ["#2c1b10", "#493322", "#6b4f36", "#d8b99a", "#f5e9dc", "#fcf9f5"],
};

/* Authored "decision in practice" proofs. Evidence only; no invented outcomes. */
const LEAD = {
  "tedx-rsu": { status: "Theme artwork and an event-day photograph.", images: ["tedx-rsu-logomark", "tedx-rsu-event"] },
  rivo: { heading: "One rule, from the kit to the application", rationale: "Keep the wordmark open, let Clar blue carry the field, and reserve yellow for the signal.", status: "Applications are mockups; public production is not established.", images: ["rivo-guidelines", "rivo-stationery"] },
  chopbox: { heading: "If it doesn't build appetite, it doesn't belong", rationale: "The sauce lid carries the decision from the logo to a physical format.", status: "Applications are proposals; manufacture and sales are unverified.", images: ["chopbox-logo-lockups", "chopbox-packaging"] },
};
const upright = (m) => Boolean(m?.w && m?.h && m.w / m.h < 1.2);

/* Figures run the full content width; pairs and galleries share it. */
const COLUMN = "100vw";
const HALF = "(min-width: 48em) 50vw, 100vw";
const ratio = (m) => (m?.w && m?.h ? (m.w / m.h).toFixed(4) : "1");

function shot(media, kind, base, plate) {
  if (!media?.src) return "";
  const sizes = kind === "cover" ? "100vw" : kind === "pair" || kind === "gallery" ? HALF : kind === "upright" ? "(min-width: 56em) 50vw, 100vw" : COLUMN;
  const caption = media.caption ? `<figcaption>${plate ? `<span>Plate ${pad(plate)}</span>` : ""}<p>${esc(media.caption)}</p></figcaption>` : "";
  const remote = media.remoteSrc && /^https:\/\/mir-s3-cdn-cf\.behance\.net\/project_modules\//.test(media.remoteSrc);
  const img = remote
    ? `<img src="${esc(media.remoteSrc)}" alt="${esc(media.alt || media.label)}" width="${media.w}" height="${media.h}" loading="${kind === "cover" ? "eager" : "lazy"}"${kind === "cover" ? ' fetchpriority="high"' : ""} referrerpolicy="no-referrer" decoding="async">`
    : picture({ src: media.src, alt: media.alt || media.label, w: media.w, h: media.h, base, sizes, eager: kind === "cover", className: kind === "cover" ? "cover__art" : "" });
  /* A cover smaller than the screen keeps its proportions instead of being stretched over it. */
  const small = kind === "cover" && media.w < 1200 ? " shot--inset" : "";
  return `<figure class="shot shot--${kind}${small}"${kind === "pair" ? ` style="--ar:${ratio(media)}"` : ""}>${img}${caption}</figure>`;
}

/* Two images side by side at one height, each at its own proportions. */
const pair = (media, base, next) => `<div class="pair">${media.map((m) => shot(m, "pair", base, next())).join("")}</div>`;

function sequence(media, base, next) {
  if (media.length >= 3) return `<div class="gallery">${media.map((m) => shot(m, "gallery", base, next())).join("")}</div>`;
  let html = "";
  for (let i = 0; i < media.length; i++) {
    if (upright(media[i]) && upright(media[i + 1])) html += pair([media[i], media[++i]], base, next);
    else html += shot(media[i], upright(media[i]) ? "upright" : "band", base, next());
  }
  return html;
}

export function casePage(slug, site = SITE) {
  const study = site.caseStudies[slug];
  const project = site.projects.find((p) => p.slug === slug);
  const path = `work/${slug}.html`;
  if (study.status !== "published")
    return { path, key: "work", body: () => `<section class="wrap page-head"><h1>${esc(project?.title || study.title)}</h1><p class="lede">Coming soon</p></section>` };

  const tone = /^#[0-9a-f]{6}$/i.test(project?.tone || "") ? project.tone : "#5D0423";
  return {
    path, key: "work", hasContactAction: true, ramp: ramps[slug], bodyClass: `case case--${token(slug)}`,
    body: (base) => {
      const lookup = new Map(study.media.map((m) => [m.src, m]));
      const hero = lookup.get(study.hero);
      const seen = new Set([study.hero]);
      const fresh = (ids) => ids.flatMap((id) => (seen.has(id) || !lookup.has(id) ? [] : (seen.add(id), [lookup.get(id)])));
      let plate = 0;
      const next = () => ++plate;
      const lead = LEAD[slug];
      // Proof plates take precedence over subsequent chapter references.
      for (const id of new Set(lead?.images || [])) {
        if (!lookup.has(id) || id === study.hero || lead.images.indexOf(id) !== lead.images.lastIndexOf(id)) {
          throw new Error(`Invalid proof plate in ${slug}: ${id}`);
        }
      }
      const leadImages = fresh(lead?.images || []);
      const facts = study.facts || {};
      const longest = project.title.length > 14 ? Math.max(...project.title.split(/\s+/).map((w) => w.length), Math.ceil(project.title.length / 2)) : project.title.length;
      const chars = Math.max(6, longest + 1);
      const figures = (html) => (html ? `<div class="chapter__media">${html}</div>` : "");
      const chapter = (c) => {
        const media = fresh(c.media || []);
        /* One upright plate stands beside its text instead of below it. */
        const beside = media.length === 1 && !media[0].remoteSrc && upright(media[0]);
        return `<section class="chapter${beside ? " chapter--beside" : ""}" id="${token(c.id)}" aria-labelledby="${token(c.id)}-t"><h2 id="${token(c.id)}-t">${esc(c.title)}</h2><div class="chapter__text">${(c.body || []).map((p) => `<p>${esc(p)}</p>`).join("")}${c.id === "results" ? `<a class="btn" href="${base}contact.html#contact">Start a conversation <span aria-hidden="true">${icon("forward")}</span></a>` : ""}</div>${figures(sequence(media, base, next))}</section>`;
      };
      const proof = () => lead ? `<section class="chapter chapter--proof"${lead.heading ? ` aria-labelledby="lead-t"><h2 id="lead-t">${esc(lead.heading)}</h2>` : ` aria-label="The decision in practice">`}<div class="chapter__text">${lead.rationale ? `<p>${esc(lead.rationale)}</p>` : ""}<p class="chapter__status">${esc(lead.status)}</p></div>${figures(leadImages.length > 1 ? pair(leadImages, base, next) : leadImages.map((m) => shot(m, "band", base, next())).join(""))}</section>` : "";
      const nextProject = site.projects.find((p) => p.slug === study.next?.slug);
      const nextLive = nextProject && nextProject.status === "published" && site.caseStudies[study.next.slug]?.status === "published";
      const nextArt = nextLive && site.caseStudies[nextProject.slug].media.find((m) => m.src === site.caseStudies[nextProject.slug].hero && !m.remoteSrc);
      return `<header class="cover" id="top"${hero && !hero.remoteSrc ? ` data-art="${token(hero.src)}"` : ""} style="--tone:${tone};--chars:${chars}">
<div class="wrap"><a class="cover__back" href="${base}work.html">${icon("back")} All work</a><h1>${esc(project.title)}</h1><p class="cover__summary">${esc(project.tagline)}</p></div>
${hero && !hero.remoteSrc ? shot(hero, "cover", base) : ""}</header>
<div class="wrap"><dl class="facts"><div><dt>Year</dt><dd>${esc(project.year || "Not documented")}</dd></div><div><dt>Deliverables</dt><dd>${esc(facts.delivered || "Not documented")}</dd></div><div><dt>Credits</dt><dd>${esc(facts.collaborators || facts.role || "Not documented")}</dd></div></dl></div>
<div class="narrative"><nav class="toc toc--bar" aria-label="Case study contents"><ol class="wrap">${study.chapters.map((c, i) => `<li><a href="#${token(c.id)}"><span aria-hidden="true">${pad(i + 1)}</span>${esc(c.label)}</a></li>`).join("")}</ol></nav>
<div class="wrap chapters">${hero?.remoteSrc ? shot(hero, "band", base) : ""}${study.chapters.map((c) => chapter(c) + (c.id === "decision" ? proof() : "")).join("")}</div></div>
${study.source && /^https:\/\/www\.behance\.net\/gallery\//.test(study.source) ? `<p class="wrap case-source"><a class="link" href="${esc(study.source)}" rel="noopener noreferrer">View on Behance</a></p>` : ""}
${nextLive ? `<a class="next${nextArt ? " next--work" : ""}"${nextArt ? ` data-art="${token(nextArt.src)}"` : ""} href="${base}work/${token(nextProject.slug)}.html" aria-label="Next case study: ${esc(study.next.title)}"><span class="wrap"><span class="next__title">${esc(study.next.title)} <span aria-hidden="true">${icon("forward")}</span></span>${nextArt ? picture({ src: nextArt.src, alt: "", w: nextArt.w, h: nextArt.h, base, sizes: "100vw" }) : ""}</span></a>` : ""}
<nav class="wrap end" aria-label="Case study navigation"><button type="button" data-print>Print</button><a href="#top">Back to top</a></nav>`;
    },
  };
}
