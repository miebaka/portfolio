import { esc } from "../lib.mjs";
import { rack, upcoming } from "../components/rack.mjs";

export default {
  path: "work.html",
  key: "work",
  body: (base) => `<section class="wrap page-head"><h1 id="archive-title">Brand systems built to travel</h1></section>
<section class="work-rack" aria-labelledby="archive-title">${rack(base)}
<ul class="wrap plain upcoming">${upcoming().map((p) => `<li><strong>${esc(p.title)}</strong><span>${esc(p.category)}${p.year ? ", " + esc(p.year) : ""}</span><span>Coming soon</span></li>`).join("")}</ul></section>`,
};
