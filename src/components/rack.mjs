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

/* How wide a folder stands: closed, closed while in preparation, and what opening adds.
   Opening always adds the same amount, so the folder under the pointer never moves away. */
const WIDTH = { live: 1, soon: .66, open: 8.6 };

function art(project, study, base) {
  const hero = study?.media.find((m) => m.src === study.hero);
  if (hero?.remoteSrc) return `<img src="${esc(hero.remoteSrc)}" alt="" width="${hero.w}" height="${hero.h}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
  return hero ? picture({ src: hero.src, alt: "", w: hero.w, h: hero.h, base, sizes: "(min-width: 64em) 60vw, 100vw", widths: [540, 810, 1080, 1440] }) : "";
}

function folder(project, index, base, study) {
  const slug = token(project.slug);
  const live = project.status === "published";
  const tone = /^#[0-9a-f]{6}$/i.test(project.tone || "") ? project.tone : "#5D0423";
  const [paper, ink] = live ? readingColors(slug) : [tone, "#ffffff"];
  const title = esc(project.title);
  const hero = study?.media.find((m) => m.src === study.hero);
  const artName = hero && !hero.remoteSrc ? ` data-art="${token(hero.src)}"` : "";
  const inside = `<span class="folder__tab" aria-hidden="true">${pad(index + 1)}</span>
<span class="folder__papers" aria-hidden="true"><i></i><i></i><i></i></span>
<span class="folder__front"><span class="folder__spine" aria-hidden="true">${title}</span>
<span class="folder__face"><span class="folder__text"><span class="folder__category">${esc(project.category)}${project.year ? `, ${esc(project.year)}` : ""}</span><strong class="folder__title">${title}</strong><span class="folder__outcome" id="preview-${slug}">${live ? esc(project.tagline) : "Coming soon"}</span>${live && study?.facts?.delivered ? `<span class="folder__facts"><b>Deliverables</b> ${esc(study.facts.delivered)}</span>` : ""}</span><span class="folder__art" aria-hidden="true">${live ? art(project, study, base) : ""}</span></span></span>`;
  const shell = `class="folder${live ? "" : " folder--soon"}${index === 0 ? " is-active" : ""}" data-slug="${slug}" style="--i:${index};--w:${live ? WIDTH.live : WIDTH.soon};--tone:${tone};--paper:${paper};--ink:${ink}"`;
  return live
    ? `<li ${shell}><a class="folder__link"${artName} href="${base}${url(project.href || `work/${slug}.html`)}" aria-label="View ${title} case study" aria-describedby="preview-${slug}">${inside}</a></li>`
    : `<li ${shell}><span class="folder__link" tabindex="0" role="group" aria-label="${title}, coming soon" aria-describedby="preview-${slug}">${inside}</span></li>`;
}

export function published(projects = SITE.projects, studies = SITE.caseStudies) {
  return projects
    .filter((p) => p.status === "published" && p.cover && studies?.[p.slug]?.status === "published" && !(p.href || "").startsWith("essays/"))
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99) || a.title.localeCompare(b.title));
}

/* Work in preparation: shown as folders that do not open a page yet. */
export function upcoming(projects = SITE.projects) {
  return projects.filter((p) => p.status === "coming-soon").sort((a, b) => Number(b.year || 9999) - Number(a.year || 9999) || a.title.localeCompare(b.title));
}

export function rack(base = "", { featuredOnly = false } = {}) {
  const list = [...published().filter((p) => !featuredOnly || p.featured === true), ...upcoming()];
  const total = list.reduce((sum, p) => sum + (p.status === "published" ? WIDTH.live : WIDTH.soon), WIDTH.open);
  return `<div class="rack" style="--grow:${WIDTH.open};--total:${total.toFixed(2)}"><button class="view-toggle" hidden type="button" aria-controls="projects"><span class="view-toggle__icon" aria-hidden="true"><i></i><i></i><i></i></span><span data-view-label>Index view</span></button><ol id="projects" class="rack__list" aria-label="Case studies">${list.map((p, i) => folder(p, i, base, SITE.caseStudies[p.slug])).join("")}</ol></div>`;
}
