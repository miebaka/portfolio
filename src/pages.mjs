import { SITE } from "../data/site.js";
import home from "./pages/home.mjs";
import work from "./pages/work.mjs";
import about from "./pages/about.mjs";
import { process as processPage, contact, accessibility, privacy, notFound } from "./pages/info.mjs";
import { essaysIndex, essayPage } from "./pages/essays.mjs";
import experiments from "./pages/experiments.mjs";
import { casePage } from "./pages/case.mjs";

export function sitePages() {
  const caseSlugs = SITE.projects
    .filter((p) => p.status !== "private" && SITE.caseStudies[p.slug] && !String(p.href || "").startsWith("essays/"))
    .map((p) => p.slug);
  const pages = [
    home, work, about, processPage, contact, accessibility, privacy, notFound, experiments, essaysIndex,
    ...SITE.writing.filter((w) => w.href.startsWith("essays/")).map(essayPage),
    ...caseSlugs.map((slug) => casePage(slug)),
  ];
  return { pages, caseSlugs };
}

export const socialCard = (path) => `assets/images/social/${path.replace(/\.html$/, "").replaceAll("/", "-")}.jpg`;
