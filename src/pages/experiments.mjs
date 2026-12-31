import { readFileSync } from "node:fs";
import { esc, pad, icon } from "../lib.mjs";

const items = JSON.parse(readFileSync(new URL("../../assets/experiments/manifest.json", import.meta.url), "utf8"));
const src = (base, file) => `${base}assets/experiments/${encodeURIComponent(file)}`;

export default {
  path: "experiments.html", key: "explorations",
  body: (base) => `<section class="lab" aria-labelledby="experiments-title" data-lab>
<div class="lab__head"><h1 id="experiments-title">Experiments</h1><p class="lab__now"><span data-lab-title>${esc(items[0].title)}</span> <span class="lab__kind" data-lab-kind>${esc(items[0].category)}</span></p><button type="button" class="pill" data-lab-open aria-haspopup="dialog">Study index</button></div>
<div class="lab__viewport" data-lab-viewport tabindex="0" role="region" aria-label="Experiment poster gallery. Swipe sideways or use the arrow keys to change artwork.">
<ol class="lab__track plain">${items.map((it, i) => `<li class="poster" data-title="${esc(it.title)}" data-kind="${esc(it.category)}"><a href="${src(base, it.file)}" target="_blank" rel="noopener noreferrer" aria-label="View ${esc(it.title)} full artwork"><img src="${src(base, it.file)}" alt="${esc(it.alt)}"${it.w ? ` width="${it.w}" height="${it.h}"` : ""} ${i === 0 ? 'fetchpriority="high" ' : ""}loading="${i < 2 ? "eager" : "lazy"}" decoding="async"><span class="poster__label"><b>${esc(it.title)}</b><i>${pad(i + 1)}</i></span></a></li>`).join("")}</ol></div>
<div class="lab__bar"><p class="lab__count" aria-hidden="true"><span data-lab-count>01</span> / ${pad(items.length)}</p><div class="lab__arrows"><button type="button" data-lab-prev aria-label="Previous experiment">${icon("back")}</button><button type="button" data-lab-next aria-label="Next experiment">${icon("forward")}</button></div></div>
<p class="sr-only" aria-live="polite" data-lab-status>${esc(items[0].title)}, 1 of ${items.length}</p>
<dialog class="lab__index" aria-labelledby="lab-index-title"><div class="index__bar"><h2 id="lab-index-title">Experiment index</h2><button type="button" data-lab-close>Close <span aria-hidden="true">${icon("close")}</span></button></div>
<ol class="plain">${items.map((it, i) => `<li><button type="button" data-lab-jump="${i}"><span>${pad(i + 1)}</span><b>${esc(it.title)}</b><i>${esc(it.category)}</i></button></li>`).join("")}</ol></dialog>
</section>`,
};
