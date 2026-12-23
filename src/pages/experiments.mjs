import { readFileSync } from "node:fs";
import { esc, pad, slugify } from "../lib.mjs";
import { hasPicture, picture } from "../components/sections.mjs";

const items = JSON.parse(readFileSync(new URL("../../assets/experiments/manifest.json", import.meta.url), "utf8"));
const src = (base, file) => `${base}assets/experiments/${encodeURIComponent(file)}`;

/* Smaller sizes once optimize:images has made them; the original until then. */
const art = (it, i, base) => {
  const stem = `experiment-${slugify(it.title)}`;
  return hasPicture(stem)
    ? picture({ src: stem, alt: it.alt, w: it.w, h: it.h, base, sizes: "(max-width: 48em) 88vw, 54vh", eager: i < 2 })
    : `<img src="${src(base, it.file)}" alt="${esc(it.alt)}"${it.w ? ` width="${it.w}" height="${it.h}"` : ""} loading="${i < 2 ? "eager" : "lazy"}" decoding="async">`;
};

export default {
  path: "experiments.html", key: "explorations",
  body: (base) => `<section class="lab" aria-labelledby="experiments-title" data-lab>
<div class="lab__head"><h1 id="experiments-title">Experiments</h1><p class="lab__now"><span data-lab-title>${esc(items[0].title)}</span> <span class="lab__kind" data-lab-kind>${esc(items[0].category)}</span></p><button type="button" class="pill" data-lab-open aria-haspopup="dialog">Study index</button></div>
<div class="lab__viewport" data-lab-viewport tabindex="0" role="region" aria-label="Experiment poster gallery. Swipe sideways or use the arrow keys to change artwork.">
<ol class="lab__track plain">${items.map((it, i) => `<li class="poster" data-title="${esc(it.title)}" data-kind="${esc(it.category)}"><a href="${src(base, it.file)}" target="_blank" rel="noopener noreferrer" aria-label="View ${esc(it.title)} full artwork">${art(it, i, base)}<span class="poster__label"><b>${esc(it.title)}</b><i>${pad(i + 1)}</i></span></a></li>`).join("")}</ol></div>
<div class="lab__bar"><p class="lab__count" aria-hidden="true"><span data-lab-count>01</span> / ${pad(items.length)}</p><div class="lab__arrows"><button type="button" data-lab-prev aria-label="Previous experiment">←</button><button type="button" data-lab-next aria-label="Next experiment">→</button></div></div>
<p class="sr-only" aria-live="polite" data-lab-status>${esc(items[0].title)}, 1 of ${items.length}</p>
<dialog class="lab__index" aria-labelledby="lab-index-title"><div class="index__bar"><h2 id="lab-index-title">Experiment index</h2><button type="button" data-lab-close>Close <span aria-hidden="true">×</span></button></div>
<ol class="plain">${items.map((it, i) => `<li><button type="button" data-lab-jump="${i}"><span>${pad(i + 1)}</span><b>${esc(it.title)}</b><i>${esc(it.category)}</i></button></li>`).join("")}</ol></dialog>
</section>
<section class="wrap section--tight lab__next" aria-label="Continue exploring"><h2>From experiments to applied design.</h2><nav aria-label="After experiments"><a class="pill" href="${base}work.html">Selected work</a><a class="pill" href="${base}essays.html">Essays</a><a class="pill" href="${base}contact.html">Start a conversation</a></nav></section>`,
};
