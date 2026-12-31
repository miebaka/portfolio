/* Folder rack: a fullscreen drawer of folders side by side, or a stacked tray on small screens.
   Each folder is a native case-study link; src/js/rack.js opens one at a time. Used by Home and Work. */
import { SITE } from "../../data/site.js";
import { esc, token, url, pad } from "../lib.mjs";
import { picture } from "./sections.mjs";

const READING = {
  "tedx-rsu": ["#4b1742", "#ffffff"],
  rivo: ["#000041", "#ffffff"],
  chopbox: ["#ffc28f", "#000000"],
  "kiki-joshua-notepad": ["#493322", "#ffffff"],
};
export const readingColors = (slug) => READING[slug] || ["#240000", "#ffffff"];

const WIDTH = { live: 1, open: 5.5 };

// Show a system in use, in reading order, without adding images to Home.
const APPLICATIONS = {
  rivo: ["rivo-tote", "rivo-stage"],
  "tedx-rsu": ["tedx-rsu-merch", "tedx-rsu-street-banner"],
  chopbox: ["chopbox-packaging", "chopbox-apron"],
  "kiki-joshua-notepad": ["kiki-joshua-seal", "kiki-joshua-print"],
};

function art(hero, base, sizes, eager = false) {
  if (hero?.remoteSrc) return `<img src="${esc(hero.remoteSrc)}" alt="" width="${hero.w}" height="${hero.h}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
  return hero ? picture({ src: hero.src, alt: "", w: hero.w, h: hero.h, base, sizes, eager, widths: [540, 810, 1080, 1440] }) : "";
}

function folder(project, index, base, study, archive) {
  const slug = token(project.slug);
  const tone = /^#[0-9a-f]{6}$/i.test(project.tone || "") ? project.tone : "#5D0423";
  const [paper, ink] = readingColors(slug);
  const title = esc(project.title);
  const hero = study?.media.find((m) => m.src === study.hero);
  const samples = archive ? (APPLICATIONS[slug] || []).map(id => study.media.find(m => m.src === id)).filter(Boolean) : [];
  const strip = samples.map(m => `<span class="folder__sample" aria-hidden="true" style="--ratio:${m.w / m.h}">${art(m, base, "30vw")}</span>`).join("");
  const artName = hero && !hero.remoteSrc ? ` data-art="${token(hero.src)}"` : "";
  const inside = `<span class="folder__tab" aria-hidden="true">${pad(index + 1)}</span>
<span class="folder__papers" aria-hidden="true"><i></i><i></i><i></i></span>
<span class="folder__front"><span class="folder__spine" aria-hidden="true">${title}</span>
<span class="folder__face"><span class="folder__text"><span class="folder__category">${esc(project.category)}${project.year ? `, ${esc(project.year)}` : ""}</span><strong class="folder__title">${title}</strong><span class="folder__outcome" id="preview-${slug}">${esc(project.tagline)}</span>${study?.facts?.delivered ? `<span class="folder__facts"><b>Deliverables</b> ${esc(study.facts.delivered)}</span>` : ""}</span><span class="folder__art" aria-hidden="true" style="--ratio:${hero ? hero.w / hero.h : 1}">${art(hero, base, "(min-width: 64em) 40vw, 100vw", archive && index === 0)}</span>${strip}</span>
<span class="folder__peek" aria-hidden="true">${art(hero, base, "(min-width: 64em) 10vw, 0px")}<span>${esc(project.category)}</span></span></span>`;
  const shell = `class="folder${index === 0 ? " is-active" : ""}" data-slug="${slug}" style="--i:${index};--w:${WIDTH.live};--tone:${tone};--paper:${paper};--ink:${ink}"`;
  return `<li ${shell}><a class="folder__link"${artName} href="${base}${url(project.href || `work/${slug}.html`)}" aria-label="View ${title} case study" aria-describedby="preview-${slug}">${inside}</a></li>`;
}

export function published(projects = SITE.projects, studies = SITE.caseStudies) {
  return projects
    .filter((p) => p.status === "published" && p.cover && studies?.[p.slug]?.status === "published" && !(p.href || "").startsWith("essays/"))
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99) || a.title.localeCompare(b.title));
}

/* Unpublished projects remain in the archive as non-interactive entries. */
export function upcoming(projects = SITE.projects) {
  return projects.filter((p) => p.status === "coming-soon").sort((a, b) => Number(b.year || 9999) - Number(a.year || 9999) || a.title.localeCompare(b.title));
}

export function rack(base = "", { featuredOnly = false } = {}) {
  const list = published().filter((p) => !featuredOnly || p.featured === true);
  const total = WIDTH.open + WIDTH.live * list.length;
  return `<div class="rack as-index" data-default-view="${featuredOnly ? "folders" : "index"}" style="--grow:${WIDTH.open};--total:${total.toFixed(2)}"><button class="view-toggle" hidden type="button" aria-controls="projects"><span class="view-toggle__icon" aria-hidden="true"><i></i><i></i><i></i></span><span data-view-label>Folder view</span></button><ol id="projects" class="rack__list" aria-label="Case studies">${list.map((p, i) => folder(p, i, base, SITE.caseStudies[p.slug], !featuredOnly)).join("")}</ol></div>`;
}
