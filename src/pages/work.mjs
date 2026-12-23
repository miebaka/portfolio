import { esc } from "../lib.mjs";
import { rack, upcoming } from "../components/rack.mjs";

export default {
  path: "work.html",
  key: "work",
  body: (base) => `<section class="wrap page-head"><h1 id="archive-title">Work archive.</h1><p class="lede">Event identity, software branding, food packaging concepts and a medical induction keepsake.</p></section>
<section class="wrap work-rack" aria-labelledby="archive-title">${rack(base)}</section>
${upcoming().length ? `<section class="wrap forthcoming"><h2>In progress</h2><ul class="plain">${upcoming().map(p => `<li>${esc(p.title)}</li>`).join("")}</ul></section>` : ""}
<nav class="wrap section more" aria-labelledby="more-title"><h2 id="more-title">Visual experiments.</h2><div><p>Poster studies in colour, typography and composition.</p><a class="pill" href="${base}experiments.html">Explore experiments</a></div></nav>`,
};
