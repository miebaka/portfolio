/* ==========================================================================
   main.js — module entry. Renders the data-driven DOM, then wires behaviour.
   Order matters: the nav must be rendered before its handlers attach.
   ========================================================================== */
import { initPageLoader } from "./core/page-loader.js";
import { initContract } from "./core/contract.js";

import { renderNavigation } from "./render/navigation.js";
import { renderWork, renderClients, renderProjectArchive } from "./render/projects.js";
import { renderCapabilities, renderProfessionalEvidence, fillSlots } from "./render/sections.js";
import { renderCaseStudy } from "./render/case-study.js";
import { renderWriting } from "./render/writing.js";
import { renderFooter } from "./render/footer.js";
import { initForm } from "./core/form.js";
import { initFooterSignature } from "./core/footer-signature.js";
import { initProjectFolderInteractions } from "./core/project-folder-interactions.js";
import { initCaseRouteTransitions } from "./core/case-route-transition.js";
import { initCopyEmail } from "./core/copy-email.js";
import { initArticleNavigation } from "./core/article-navigation.js";
import { initExperimentsSpatial } from "./render/experiments.js";
import { initSectionLinks, replaceSectionHash } from "./core/section-links.js";
import { initEvidenceLens } from "./core/evidence-lens.js";
import { initMediaInspector } from "./core/media-inspector.js";
import { clearReadingPosition, initReadingResume, rememberReadingPosition } from "./core/reading-memory.js";
import { initFooterOverflow } from "./core/footer-overflow.js";

/* Verify the HTML/JS contract before rendering anything. A mount name that
   exists in one half but not the other is reported here instead of showing up
   later as a section that silently never filled. See js/core/contract.js. */
const page = document.body.dataset.page || "";
const has = (selector) => Boolean(document.querySelector(selector));
const isCaseStudy = Boolean(document.body.dataset.case);
const run = (label, task) => {
  try { task(); }
  catch (error) { console.error("[portfolio] " + label + " failed", error); }
};

run("DOM contract", initContract);

/* Render: build markup from site data into the [data-mount] points. */
run("navigation render", renderNavigation);
if (page === "home") run("Page loader", initPageLoader);
if (page === "home") run("Opening film", () => {
  const hero = document.querySelector(".home-landing--film");
  if (!hero) return;
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = hero.querySelector(".home-film__scene");
  if (!scene || reduced.matches || root.dataset.motion === "reduced" || location.hash || document.hidden || scrollY > 0) return;
  let started = false;
  const stop = () => {
    observer.disconnect();
    delete hero.dataset.filmIntro;
    document.removeEventListener("pointerdown", stop);
    document.removeEventListener("keydown", stop);
    document.removeEventListener("visibilitychange", stop);
    window.removeEventListener("pagehide", stop);
    reduced.removeEventListener("change", stop);
    scene.removeEventListener("animationend", onEnd);
  };
  const onEnd = event => {
    if (event.target === scene && event.animationName === "home-film-open") stop();
  };
  const start = () => {
    if (reduced.matches || root.dataset.motion === "reduced" || document.hidden || scrollY > 0) { stop(); return; }
    if (started || document.querySelector(".page-loader")) return;
    started = true;
    observer.disconnect();
    observer.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    hero.dataset.filmIntro = "";
  };
  const observer = new MutationObserver(() => {
    if (root.dataset.motion === "reduced") stop();
    else if (!started) start();
  });
  observer.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  observer.observe(document.body, { childList: true });
  document.addEventListener("pointerdown", stop, { passive: true });
  document.addEventListener("keydown", stop);
  document.addEventListener("visibilitychange", stop);
  window.addEventListener("pagehide", stop);
  reduced.addEventListener("change", stop);
  scene.addEventListener("animationend", onEnd);
  start();
});
if (has('[data-mount="work"], [data-mount="work-grid"]')) run("work render", renderWork);
if (has('[data-project-archive]')) run("project archive render", renderProjectArchive);
if (has('[data-mount="clients"]')) run("clients render", renderClients);
if (has('[data-mount="capabilities"]')) run("capabilities render", renderCapabilities);
if (has('[data-mount="experience"], [data-mount="cv"]')) run("professional evidence render", renderProfessionalEvidence);
if (isCaseStudy) run("case study render", renderCaseStudy);
if (page === "home" || isCaseStudy) run("Fit display title", () => {
  const name = document.querySelector(".home-landing h1, .case-cover h1");
  if (!name) return;
  const fit = () => {
    const available = name.clientWidth;
    if (!available) return;
    const style = getComputedStyle(name);
    const probe = document.createElement("span");
    Object.assign(probe.style, {position:"absolute",visibility:"hidden",whiteSpace:"nowrap",font:style.font,letterSpacing:style.letterSpacing});
    probe.setAttribute("aria-hidden", "true");
    probe.textContent = name.textContent.trim();
    document.body.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    if (width > 0) {
      const size = parseFloat(style.fontSize);
      name.style.setProperty("--home-name-fit", (size * available * .985 / width / parseFloat(getComputedStyle(document.documentElement).fontSize)) + "rem");
    }
  };
  let lastWidth = 0;
  if ("ResizeObserver" in window) new ResizeObserver(() => {
    if (name.clientWidth !== lastWidth) { lastWidth = name.clientWidth; fit(); }
  }).observe(name);
  document.fonts?.ready.then(fit);
  fit();
});
if (has('[data-mount="writing"]')) run("writing render", renderWriting);
run("footer render", renderFooter);
run("footer overflow", initFooterOverflow);
run("content slots", fillSlots);
run("copy email", initCopyEmail);
if (page === "writing" && has(".article-body")) run("article navigation", initArticleNavigation);
if (page === "explorations") run("experiments spatial archive", () => { void initExperimentsSpatial(); });

/* Behaviour: attach handlers to the freshly rendered DOM. */
run("project-folder interaction", initProjectFolderInteractions);
run("case-study route transitions", initCaseRouteTransitions);
run("footer signature", initFooterSignature);
if (page === "contact") run("contact form", initForm);

// The case legend is bounded by the narrative and shares the essay scroll-spy treatment.
if (isCaseStudy) run("case study navigation", () => {
  const links = [...document.querySelectorAll(".case-toc a")];
  const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
  if (!links.length) return;
  initReadingResume({ root: document.querySelector(".article-reading") });
  let frame = 0;
  const update = () => {
    frame = 0;
    let active = -1;
    chapters.forEach((chapter, index) => {
      if (chapter && chapter.getBoundingClientRect().top <= Math.max(120, innerHeight * .28 + 24)) active = index;
    });
    links.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    if (active >= 0) {
      const chapter = chapters[active];
      replaceSectionHash(chapter?.id);
      rememberReadingPosition(chapter?.id, links[active]?.textContent.trim());
      if (active === chapters.length - 1 && scrollY + innerHeight >= document.documentElement.scrollHeight - 120) clearReadingPosition();
    }
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });
  update();
  initSectionLinks({ root: document.querySelector(".case-narrative__copy"), headingSelector: ".case-chapter__heading" });
});
if (isCaseStudy) {
  run("case study evidence lens", initEvidenceLens);
  run("case study media inspector", initMediaInspector);
  run("case study print control", () => document.querySelector("[data-print-case]")?.addEventListener("click", () => print()));
}
