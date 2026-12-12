/* Project presentation for the shared editorial indexes. */
import { SITE } from "../../data/site.js";
import { escapeHTML as esc, safeToken, safeURL, mount, basePath } from "../utilities/dom.js";
import { MOUNT } from "../core/contract.js";
import { projectReadingColors } from "./project-reading-colors.js";

/* Covers that ship optimised files. Others fall back to the plain folder face. */
const FOLDER_ART = new Set(["rivo-in-use", "tedx-rsu-campus-banner", "chopbox-platter"]);

export function renderWork() {
  const el = mount(MOUNT.WORK_GRID);
  if (!el) return;
  el.className = "home-project-list";
  el.dataset.workView = "landscape-folders";
  if (el.dataset.prerendered !== "true")
    el.innerHTML = renderHomeProjectList(SITE.projects, SITE.caseStudies, basePath());
}

/* Home and Work share one physical landscape folder construction, with
   native case-study links and five non-interactive paper sheets. */
function renderFolderCard(project, index, base, study) {
  const slug = safeToken(project.slug);
  const title = esc(project.title);
  const tone = /^#[0-9a-fA-F]{6}$/.test(project.tone || "") ? project.tone : "#002080";
  const onColor = slug === "chopbox" ? "#000000" : "#ffffff";
  const [readingTone, readingInk] = projectReadingColors(slug);
  const href = base + safeURL(project.href || "work/" + slug + ".html");
  const number = String(index + 1).padStart(2, "0");
  const papers = Array.from({ length: 5 }, (_, paperIndex) =>
    '<span class="project-folder__paper project-folder__paper--' + (paperIndex + 1) +
    '" aria-hidden="true"></span>').join("");
  const art = FOLDER_ART.has(project.cover)
    ? '<span class="project-folder__art" aria-hidden="true"><img src="' + base + 'assets/images/optimized/' + safeToken(project.cover) + '-540.jpg" alt="" width="540" height="405" loading="lazy" decoding="async"></span>'
    : '';
  const preview = '<span class="project-folder__preview" id="folder-preview-' + slug + '">' +
    '<span class="project-folder__category">' + esc(project.category) + (project.year ? ', ' + esc(project.year) : '') + '</span>' +
    (study?.facts?.role ? '<span class="project-folder__category">' + esc(study.facts.role) + '</span>' : '') +
    '<span class="project-folder__outcome">' + esc(project.tagline) + '</span></span>';
  return '<li class="project-folder project-folder--' + slug + '" data-slug="' + slug +
    '" style="--folder-index:' + index + ';--folder-tone:' + tone + ';--folder-on:' + onColor + ';--folder-reading-tone:' + readingTone + ';--folder-reading-ink:' + readingInk + '">' +
    '<a class="project-folder__link" href="' + href + '" aria-label="View ' + title + ' case study"' +
    ' aria-describedby="folder-preview-' + slug + '">' +
    '<span class="project-folder__back" aria-hidden="true"><span class="project-folder__tab">' +
    '<span class="project-folder__tab-number">' + number + '</span></span></span>' + papers +
    '<span class="project-folder__front"><span class="project-folder__copy">' +
    '<strong class="project-folder__title">' + title + '</strong>' +
    preview + '</span>' + art + '</span></a></li>';
}

export function renderFolderStack(projects, base = "", studies = SITE.caseStudies) {
  return '<div class="home-folder-stack project-folder-stack"><div class="home-folder-stack__viewport">' +
    '<div class="project-folder-stack__stage">' +
    '<ol class="project-folder-stack__cards home-folder-stack__cards" aria-label="Selected case studies">' +
    projects.map((project, index) => renderFolderCard(project, index, base, studies?.[project.slug])).join("") +
    '</ol></div></div></div>';
}

export function renderHomeProjectList(projects = SITE.projects, studies = SITE.caseStudies, base = "") {
  const selected = projects
    .filter(project => project.featured === true &&
      project.status === "published" && project.cover &&
      studies?.[project.slug]?.status === "published")
    .sort((a, b) => (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) -
      (b.featuredOrder ?? Number.MAX_SAFE_INTEGER));
  return renderFolderStack(selected, base, studies);
}

export function renderProjectArchive() {
  const el = document.querySelector("[data-project-archive]");
  if (!el) return;
  el.className = "project-folder-stack";
  if (el.dataset.prerendered !== "true")
    el.innerHTML = renderProjectArchiveMarkup(SITE.projects, basePath(), SITE.caseStudies);
}

/* Filing Cabinet V2: the source data determines the filing order and truthful
   divider dates; case studies stay ordinary links even if JS fails entirely. */
/* Published projects become layered, native-link paper folders.
   The design works without WebGL or any hover-specific JavaScript. */
export function renderProjectFolderStackMarkup(projects = SITE.projects, studies = SITE.caseStudies, base = "") {
  const published = projects
    .filter(project => project.status === "published" &&
      studies?.[project.slug]?.status === "published" &&
      project.cover && !(project.href || "").startsWith("essays/"))
    .sort((a, b) => (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) -
      (b.featuredOrder ?? Number.MAX_SAFE_INTEGER) || a.title.localeCompare(b.title));

  return renderFolderStack(published, base, studies);
}

export function renderProjectArchiveMarkup(projects = SITE.projects, base = "", studies = SITE.caseStudies) {
  const inProgress = projects
    .filter(project => project.status === "coming-soon" && project.featured !== true)
    .sort((a, b) => Number(b.year) - Number(a.year) || a.title.localeCompare(b.title));
  const progressMarkup = inProgress.length
    ? '<div class="project-archive__progress" role="region" aria-labelledby="in-progress-title"><div class="project-archive__progress-head"><h2 id="in-progress-title">Projects in progress.</h2></div><p>Case studies in preparation; not yet published.</p><ul>' +
      inProgress.map(project =>
        '<li><span>' + esc(project.title) + '</span><time>' + esc(project.year) + '</time></li>').join("") +
      '</ul></div>'
    : "";
  const collectionMarkup = '<nav class="project-archive__collections reference-panel" aria-labelledby="more-practice-title"><h2 id="more-practice-title">Explore the thinking behind the work.</h2><div><p>See how I explore visual ideas and challenge design decisions beyond client briefs.</p><a class="reference-link" href="' + base + 'experiments.html">Explore experiments</a></div></nav>';
  return renderProjectFolderStackMarkup(projects, studies, base) + progressMarkup + collectionMarkup;
}

function clientItem(client) {
  const dims = client.logoW ? ' width="' + client.logoW + '" height="' + client.logoH + '"' : ' height="32"';
  const inner = client.logo
    ? '<img src="' + esc(client.logo) + '" alt="' + esc(client.name) + '"' + dims + ' decoding="async">'
    : '<span class="marquee__wordmark">' + esc(client.name) + "</span>";

  // One measured height across logos; SVGs retain their intrinsic proportions.
  return '<li class="marquee__item" style="--logo-optical:' + (Number.isFinite(client.optical) ? client.optical : 1) + '">' + inner + '</li>';
}

export function renderClients() {
  const el = mount(MOUNT.CLIENTS);
  if (!el || !SITE.clients || !SITE.clients.length) return;
  const items = SITE.clients.map(clientItem).join("");
  el.className = "client-marquee";
  el.innerHTML =
    '<div class="client-marquee__track"><ul class="client-proof">' +
    items +
    '</ul><ul class="client-proof" aria-hidden="true">' +
    items +
    "</ul></div>";
  let control = el.parentElement?.querySelector(".client-marquee__control");
  if (!control && el.parentElement) {
    control = el.ownerDocument.createElement("button");
    control.type = "button";
    control.className = "client-marquee__control";
    control.setAttribute("aria-label", "Pause logo scrolling");
    el.parentElement.insertBefore(control, el);
  }
  const controller = createMarqueeController(el, { control });
  addEventListener("pagehide", (event) => {
    if (!event.persisted) controller.destroy();
  });
}

export function renderClientProofMarkup(clients = SITE.clients) {
  return '<ul class="client-proof">' + (clients || []).map(clientItem).join("") + "</ul>";
}

export function createMarqueeController(root, deps = {}) {
  const doc = deps.document || root.ownerDocument || document;
  const Observer =
    deps.IntersectionObserver === undefined ? globalThis.IntersectionObserver : deps.IntersectionObserver;
  const AttrObserver =
    deps.MutationObserver === undefined ? doc.defaultView?.MutationObserver : deps.MutationObserver;
  const motionQuery = doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");
  const { control } = deps;
  let userPaused = false;
  let visible = !Observer;
  let destroyed = false;
  const track = root.querySelector?.(".client-marquee__track");

  const isReduced = () => {
    const chosen = doc.documentElement?.dataset.motion;
    return chosen === "reduced" || Boolean(motionQuery?.matches);
  };
  const sync = () => {
    const reduced = isReduced();
    const running = !reduced && !userPaused && !destroyed && visible && !doc.hidden;
    if (control) {
      control.hidden = reduced || destroyed;
      control.textContent = userPaused ? "Resume logo scrolling" : "Pause logo scrolling";
    }
    root.dataset.marqueeMode = reduced ? "static" : "scroll";
    root.classList.toggle("is-running", running);
    root.dataset.marqueeState = running ? "playing" : "paused";
    if (track) { track.style.animation = ""; track.style.transform = ""; }
  };
  const onToggle = () => { userPaused = !userPaused; sync(); };
  control?.addEventListener("click", onToggle);
  const onVisibility = () => sync();
  doc.addEventListener("visibilitychange", onVisibility);
  motionQuery?.addEventListener?.("change", onVisibility);
  const preferences = AttrObserver && doc.documentElement
    ? new AttrObserver(sync)
    : null;
  preferences?.observe(doc.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  const observer = Observer
    ? new Observer(
        ([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          sync();
        },
        { threshold: 0.1 },
      )
    : null;
  observer?.observe(root);
  sync();
  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      control?.removeEventListener("click", onToggle);
      observer?.disconnect();
      preferences?.disconnect();
      motionQuery?.removeEventListener?.("change", onVisibility);
      doc.removeEventListener("visibilitychange", onVisibility);
      sync();
    },
  };
}
