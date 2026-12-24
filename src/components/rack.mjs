/* Folder rack: portrait folders in a drawer. Each folder is a native case-study link;
   src/js/rack.js opens one at a time. Used by Home and Work. */
import { SITE } from "../../data/site.js";
import { esc, token, url, pad, ROMAN } from "../lib.mjs";

const READING = {
  "tedx-rsu": ["#4b1742", "#ffffff"],
  rivo: ["#000041", "#ffffff"],
  chopbox: ["#ffc28f", "#000000"],
  "kiki-joshua-notepad": ["#493322", "#ffffff"],
};
export const readingColors = (slug) => READING[slug] || ["#240000", "#ffffff"];

function folder(project, index, base, study) {
  const slug = token(project.slug);
  const soon = project.status !== "published";
  const tone = /^#[0-9a-f]{6}$/i.test(project.tone || "") ? project.tone : "#5D0423";
  const [paper, ink] = project.status === "published" ? readingColors(slug) : [tone, "#ffffff"];
  const title = esc(project.title);
  const chapters = (study?.chapters || []).slice(0, 5).map((c, n) => `<li><b>${ROMAN[n]}</b>${esc(c.label)}</li>`).join("");
  const sheets = [1, 2, 3, 4, 5].map((n) => `<span class="folder__sheet folder__sheet--${n}" aria-hidden="true"></span>`).join("");
  if (soon) return `<li class="folder folder--soon" data-slug="${slug}" style="--i:${index};--tone:${tone};--paper:${paper};--ink:${ink}">
<span class="folder__link" tabindex="0" role="group" aria-label="${title}, coming soon" aria-describedby="preview-${slug}">
<span class="row-art" aria-hidden="true">${soon ? "" : slug === "kiki-joshua-notepad" ? `<span class="notepad">Kiki Joshua</span>` : `<img loading="lazy" width="144" height="96" alt="" src="${base}assets/images/optimized/${token(project.cover)}-540.webp">`}</span><span class="folder__back" aria-hidden="true"><span class="folder__tab">${pad(index + 1)}</span></span>${sheets}
<span class="folder__front">
<span class="folder__category">${esc(project.category)}${project.year ? `, ${esc(project.year)}` : ""}</span>
<span class="folder__vname" aria-hidden="true">${title}</span>
<span class="folder__face"><span class="folder__num" aria-hidden="true">${pad(index + 1)}</span><strong class="folder__title">${title}</strong><span class="folder__outcome" id="preview-${slug}">Coming soon</span></span>
</span></span></li>`;
  return `<li class="folder" data-slug="${slug}" style="--i:${index};--tone:${tone};--paper:${paper};--ink:${ink}">
<a class="folder__link" href="${base}${url(project.href || `work/${slug}.html`)}" aria-label="View ${title} case study" aria-describedby="preview-${slug}">
<span class="row-art" aria-hidden="true">${soon ? "" : slug === "kiki-joshua-notepad" ? `<span class="notepad">Kiki Joshua</span>` : `<img loading="lazy" width="144" height="96" alt="" src="${base}assets/images/optimized/${token(project.cover)}-540.webp">`}</span><span class="folder__back" aria-hidden="true"><span class="folder__tab">${pad(index + 1)}</span></span>${sheets}
<span class="folder__front">
<span class="folder__category">${esc(project.category)}${project.year ? `, ${esc(project.year)}` : ""}</span>
<span class="folder__vname" aria-hidden="true">${title}</span>
<span class="folder__face"><span class="folder__num" aria-hidden="true">${pad(index + 1)}</span><strong class="folder__title">${title}</strong><span class="folder__outcome" id="preview-${slug}">${esc(project.tagline)}</span><ol class="folder__chapters" aria-hidden="true">${chapters}</ol></span>
</span></a></li>`;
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
  return `<div class="rack"><button class="view-toggle pill" hidden type="button" aria-controls="projects"><span aria-hidden="true">☷</span><span data-view-label>Index view</span></button><div class="rack__drawer"><ol id="projects" class="rack__list" aria-label="Case studies">${list.map((p, i) => folder(p, i, base, SITE.caseStudies[p.slug])).join("")}</ol></div></div>`;
}
