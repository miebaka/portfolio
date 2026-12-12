import { SITE } from "../../data/site.js";
import { rack } from "../components/rack.mjs";
import { esc } from "../lib.mjs";

export default {
  path: "work.html",
  key: "work",
  body: (base) => {
    const upcoming = SITE.projects.filter((p) => p.status === "coming-soon" && p.featured !== true).sort((a, b) => Number(b.year) - Number(a.year) || a.title.localeCompare(b.title));
    return `<section class="wrap page-head"><h1 id="archive-title">Brand systems built to travel.</h1></section>
<section class="wrap work-rack" aria-labelledby="archive-title">${rack(base)}</section>
${upcoming.length ? `<section class="wrap section" aria-labelledby="in-progress-title"><h2 id="in-progress-title">Projects in progress.</h2><p class="measure">Case studies in preparation; not yet published.</p>
<ul class="progress plain">${upcoming.map((p) => `<li><span>${esc(p.title)}</span><time>${esc(p.year)}</time></li>`).join("")}</ul></section>` : ""}
<nav class="wrap section more" aria-labelledby="more-title"><h2 id="more-title">Explore the thinking behind the work.</h2><div><p>See how I explore visual ideas and challenge design decisions beyond client briefs.</p><a class="pill" href="${base}experiments.html">Explore experiments</a></div></nav>`;
  },
};
