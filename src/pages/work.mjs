import { rack } from "../components/rack.mjs";

export default {
  path: "work.html",
  key: "work",
  body: (base) => `<section class="wrap page-head"><h1 id="archive-title">Brand systems built to travel.</h1></section>
<section class="wrap work-rack" aria-labelledby="archive-title">${rack(base)}</section>
<nav class="wrap section more" aria-labelledby="more-title"><h2 id="more-title">Explore the thinking behind the work.</h2><div><p>See how I explore visual ideas and challenge design decisions beyond client briefs.</p><a class="pill" href="${base}experiments.html">Explore experiments</a></div></nav>`,
};
