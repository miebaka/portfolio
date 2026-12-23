/* Case study template: cover, facts, chapter rail, chapters with their images, next project. */
import { SITE } from "../../data/site.js";
import { casePresentation } from "../../data/case-presentation.js";
import { onColor, rampFromTone } from "../js/ramp.js";
import { esc, token, url, pad } from "../lib.mjs";
import { picture } from "../components/sections.mjs";

/* On its own, an upright or low-resolution image stays narrower than the column. */
const alone = (m) => (upright(m) || m.w < 1000 ? "upright" : "band");
const upright = (m) => Boolean(m?.w && m?.h && m.w / m.h < 1.2);

/* Figures sit in the reading column beside the chapter rail from 64em up. */
const COLUMN = "(min-width: 64em) calc(100vw - 25rem), 100vw";
/* The share of a pair each image fills, so the browser fetches no more than it shows. */
const share = (part) => `(min-width: 64em) calc((100vw - 25rem) * ${part.toFixed(2)}), (min-width: 48em) ${Math.round(part * 94)}vw, 100vw`;
const HALF = "(min-width: 64em) calc(50vw - 12rem), (min-width: 48em) 50vw, 100vw";
const ratio = (m) => (m?.w && m?.h ? (m.w / m.h).toFixed(4) : "1");

function shot(media, kind, base, plate, fit) {
  if (!media?.src) return "";
  const sizes = fit ? fit : kind === "cover" ? "100vw" : kind === "split" ? "(min-width: 56em) 50vw, 100vw" : kind === "pair" || kind === "gallery" ? HALF : kind === "upright" ? "(max-width: 48em) 100vw, 46rem" : COLUMN;
  const caption = media.caption ? `<figcaption>${plate ? `<span>PLATE ${pad(plate)}</span>` : ""}<p>${esc(media.caption)}</p></figcaption>` : "";
  const remote = media.remoteSrc && /^https:\/\/mir-s3-cdn-cf\.behance\.net\/project_modules\//.test(media.remoteSrc);
  const img = remote
    ? `<img src="${esc(media.remoteSrc)}" alt="${esc(media.alt || media.label)}" width="${media.w}" height="${media.h}" loading="lazy" referrerpolicy="no-referrer" decoding="async">`
    : picture({ src: media.src, alt: media.alt || media.label, w: media.w, h: media.h, base, sizes, eager: kind === "cover" || kind === "split", className: kind === "cover" || kind === "split" ? "cover__art" : "", style: kind === "cover" || kind === "split" ? `view-transition-name:art-${token(media.src)}` : "" });
  return `<figure class="shot shot--${kind === "split" ? "cover" : kind}"${kind === "pair" ? ` style="--ar:${ratio(media)}"` : ""}>${img}${caption}</figure>`;
}

/* Two images side by side at one height, each at its own proportions. */
const pair = (media, base, next) => `<div class="pair">${media.map((m) => shot(m, "pair", base, next(), share(ratio(m) / media.reduce((sum, x) => sum + Number(ratio(x)), 0)))).join("")}</div>`;

function sequence(media, base, next) {
  if (media.length >= 3) return `<div class="gallery">${media.map((m, i) => shot(m, "gallery", base, next(), i === 0 && media.length % 2 ? COLUMN : undefined)).join("")}</div>`;
  let html = "";
  for (let i = 0; i < media.length; i++) {
    if (upright(media[i]) && upright(media[i + 1])) html += pair([media[i], media[++i]], base, next);
    else html += shot(media[i], alone(media[i]), base, next());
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
  const dress = casePresentation[slug] || {}, withheld = new Set(dress.withheld);
  return {
    path, key: "work", ramp: dress.ramp || rampFromTone(tone), bodyClass: `case case--${token(slug)}`,
    body: (base) => {
      const lookup = new Map(study.media.filter((m) => !withheld.has(m.src)).map((m) => [m.src, m]));
      const hero = lookup.get(study.hero);
      const seen = new Set([study.hero]);
      const fresh = (ids) => ids.flatMap((id) => (seen.has(id) || !lookup.has(id) ? [] : (seen.add(id), [lookup.get(id)])));
      let plate = 0;
      const next = () => ++plate;
      const lead = dress.lead;
      const swatches = (id) => (dress.swatches?.chapter === id ? `<figure class="shot"><ul class="swatches plain">${dress.swatches.colors.map(([name, hex]) => `<li style="background:${esc(hex)};color:${onColor(hex)}">${esc(name)}</li>`).join("")}</ul><figcaption><p>${esc(dress.swatches.caption)}</p></figcaption></figure>` : "");
      const leadImages = fresh(lead?.images || []);
      const facts = study.facts || {};
      const longest = project.title.length > 14 ? Math.max(...project.title.split(/\s+/).map((w) => w.length), Math.ceil(project.title.length / 2)) : project.title.length;
      const chars = Math.max(6, longest + 1);
      const figures = (html) => (html ? `<div class="chapter__media">${html}</div>` : "");
      const chapter = (c) => `<section class="chapter" id="${token(c.id)}" aria-labelledby="${token(c.id)}-t"><h2 id="${token(c.id)}-t">${esc(c.title)}</h2>${(c.body || []).map((p) => `<p>${esc(p)}</p>`).join("")}${figures(swatches(c.id) + sequence(fresh(c.media || []), base, next))}</section>`;
      const proof = () => lead ? `<section class="chapter chapter--proof" aria-labelledby="lead-t"><h2 id="lead-t">${esc(lead.heading)}</h2><p>${esc(lead.rationale)}</p><p class="chapter__status">${esc(lead.status)}</p>${figures(leadImages.length > 1 ? pair(leadImages, base, next) : leadImages.map((m) => shot(m, alone(m), base, next())).join(""))}</section>` : "";
      const nextProject = SITE.projects.find((p) => p.slug === study.next?.slug);
      const nextLive = nextProject && nextProject.status === "published" && SITE.caseStudies[study.next.slug]?.status === "published";
      /* Square and upright covers sit beside the title instead of being cropped to a band. */
      const split = hero && !hero.remoteSrc && upright(hero);
      const nextArt = nextLive && SITE.caseStudies[nextProject.slug].media.find((m) => m.src === SITE.caseStudies[nextProject.slug].hero && !m.remoteSrc);
      return `<header class="cover" id="top" style="--tone:${tone};--chars:${chars}">
<div class="wrap${split ? " cover__split" : ""}"><div class="cover__copy"><a class="cover__back" href="${base}work.html">← All work</a><h1>${esc(project.title)}</h1><p class="cover__summary">${esc(project.tagline)}</p></div>
${hero && !hero.remoteSrc ? shot(hero, split ? "split" : "cover", base) : ""}</div></header>
<div class="wrap"><dl class="facts"><div><dt>Year</dt><dd>${esc(project.year || "Not documented")}</dd></div><div><dt>Deliverables</dt><dd>${esc(facts.delivered || "Not documented")}</dd></div><div><dt>My role</dt><dd>${esc(facts.role || "Not documented")}</dd></div>${facts.collaborators ? `<div><dt>Credits</dt><dd>${esc(facts.collaborators)}</dd></div>` : ""}</dl></div>
<div class="wrap narrative"><nav class="toc" aria-label="Case study contents"><ol>${study.chapters.map((c, i) => `<li><a href="#${token(c.id)}"><span aria-hidden="true">${pad(i + 1)}</span>${esc(c.label)}</a></li>`).join("")}</ol></nav>
<div class="chapters">${hero?.remoteSrc ? shot(hero, "band", base) : ""}${study.chapters.map((c) => chapter(c) + (c.id === "decision" ? proof() : "")).join("")}</div></div>
${study.source && /^https:\/\/www\.behance\.net\/gallery\//.test(study.source) ? `<p class="wrap"><a class="link" href="${esc(study.source)}" rel="noopener noreferrer">Original project on Behance</a></p>` : ""}
${nextLive ? `<a class="next${nextArt ? " next--work" : ""}" href="${base}work/${token(nextProject.slug)}.html" aria-label="Next case study: ${esc(study.next.title)}"><span class="wrap"><span class="next__title">${esc(study.next.title)} <span aria-hidden="true">→</span></span>${nextArt ? picture({ src: nextArt.src, alt: "", w: nextArt.w, h: nextArt.h, base, sizes: "(max-width: 56em) 100vw, 50vw", style: `view-transition-name:art-${token(nextArt.src)}` }) : ""}</span></a>` : ""}
<nav class="wrap end" aria-label="Case study navigation"><button type="button" data-print>Save / print case study</button><a href="${base}contact.html">Send an enquiry</a><a href="mailto:${esc(SITE.email)}">Email directly</a><a href="${base}work.html">All work</a><a href="#top">Back to top</a></nav>`;
    },
  };
}
