import { rack } from "../components/rack.mjs";

export default {
  path: "work.html",
  key: "work",
  body: (base) => `<section class="wrap page-head"><h1 id="archive-title">Work archive.</h1><p class="lede">Explore the briefs, design decisions and finished work behind each project.</p></section>
<section class="wrap work-rack" aria-labelledby="archive-title">${rack(base)}</section>
<nav class="wrap section more" aria-labelledby="more-title"><h2 id="more-title">Visual experiments.</h2><div><p>Poster studies in colour, typography and composition.</p><a class="pill" href="${base}experiments.html">Explore experiments</a></div></nav>`,
};
