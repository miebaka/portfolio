/* Folder rack: portrait folders in a drawer. Each folder is a native case-study link;
   src/js/rack.js opens one at a time. The static archive starts as a list. */
import { SITE } from "../../data/site.js";
import { casePresentation } from "../../data/case-presentation.js";
import { esc, token, url, pad, ROMAN } from "../lib.mjs";


function folder(project, index, base, study) {
  const slug = token(project.slug);
  const tone = /^#[0-9a-f]{6}$/i.test(project.tone || "") ? project.tone : "#5D0423";
  const [paper, ink] = casePresentation[slug]?.folder || [tone, "#ffffff"];
  const title = esc(project.title);
  const chapters = (study?.chapters || []).slice(0, 5).map((c, n) => `<li><b>${ROMAN[n]}</b>${esc(c.label)}</li>`).join("");
  const sheets = [1, 2, 3, 4, 5].map((n) => `<span class="folder__sheet folder__sheet--${n}" aria-hidden="true"></span>`).join("");
  return `<li class="folder" data-slug="${slug}" style="--i:${index};--tone:${tone};--paper:${paper};--ink:${ink}">
<a class="folder__link" href="${base}${url(project.href || `work/${slug}.html`)}" aria-label="View ${title} case study" aria-describedby="preview-${slug}">
<span class="row-art" aria-hidden="true">${slug === "kiki-joshua-notepad" ? `<span class="notepad">Kiki-Joshua</span>` : `<img loading="lazy" width="144" height="96" alt="" src="${base}assets/images/optimized/${token(project.indexImage || project.cover)}-540.webp">`}</span><span class="folder__back" aria-hidden="true"><span class="folder__tab">${pad(index + 1)}</span></span>${sheets}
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

/* Titles only, outside the interactive list. */
export function upcoming(projects = SITE.projects) {
  return projects.filter((p) => p.status === "coming-soon").sort((a, b) => Number(b.year || 9999) - Number(a.year || 9999) || a.title.localeCompare(b.title));
}

export function rack(base = "") {
  const list = published();
  return `<div class="rack as-index"><button class="view-toggle" hidden type="button" aria-controls="projects"><span aria-hidden="true">☷　</span><span data-view-label>Folder view</span></button><div class="rack__drawer"><ol id="projects" class="rack__list" aria-label="Case studies">${list.map((p, i) => folder(p, i, base, SITE.caseStudies[p.slug])).join("")}</ol></div></div>`;
}
