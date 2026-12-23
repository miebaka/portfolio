import { readFileSync } from "node:fs";
import { SITE } from "../../data/site.js";
import { esc, token, pad } from "../lib.mjs";
import { writingList, picture } from "../components/sections.mjs";

export const essaysIndex = {
  path: "essays.html", key: "writing",
  body: (base) => `<section class="wrap page-head"><h1>Essays on design, access and brand decisions.</h1><p class="lede">Notes on the decisions that shape brands, culture and accessible design.</p></section>
<section class="wrap section--tight" aria-labelledby="latest-title"><h2 id="latest-title" class="sr-only">Latest writing</h2>${writingList(SITE.writing, base)}</section>`,
};

/* Per-essay facts that live in the page, not in data/writing.js. */
const ESSAYS = {
  "designing-for-disability-in-nigeria": { h1: "Making the World More Accessible: Designing for the Disabled", summary: "A practical note on designing with disabled people in Nigeria, including dated evidence, questions and places to start.", alt: "A footballer mid-kick in a cloud of red dust, a still from the campaign discussed in the essay.", cover: "disability-flying-stars" },
  "when-the-swoosh-lost-its-soul": { h1: "When the Swoosh Lost Its Soul", summary: "A designer’s reading of how creative and commercial decisions can weaken a brand’s cultural value.", alt: "Nike advertisement close-up of a face with overlaid text, referenced in the essay.", cover: "swoosh-dream-crazy" },
};

export function essayPage(entry) {
  const slug = entry.href.replace(/^essays\/|\.html$/g, "");
  const info = ESSAYS[slug];
  /* Every h2 becomes an entry in the contents rail; ids are added where the essay has none. */
  const contents = [];
  const body = readFileSync(new URL(`../content/essays/${slug}.html`, import.meta.url), "utf8")
    .replace(/<h2(?: id="([^"]+)")?>([\s\S]*?)<\/h2>/g, (_, id, text) => {
      id ||= text.replace(/&[a-z]+;/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      contents.push([id, text]);
      return `<h2 id="${id}">${text}</h2>`;
    });
  const next = SITE.writing.find((w) => w !== entry);
  const date = new Date(entry.date).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  return {
    path: entry.href, key: "writing", bodyClass: "article", type: "article",
    body: (base) => `<section class="wrap article-head"><h1>${info.h1}</h1><p class="lede">${esc(info.summary)}</p><p class="meta"><time datetime="${esc(entry.date)}">${date}</time> · ${esc(entry.readingTime)}</p></section>
<figure class="wrap article-cover">${picture({ src: info.cover, alt: info.alt, w: 1080, h: 720, base, eager: true })}</figure>
<div class="wrap narrative"><nav class="toc" aria-label="Essay contents"><ol>${contents.map(([id, text], i) => `<li><a href="#${id}"><span aria-hidden="true">${pad(i + 1)}</span>${text}</a></li>`).join("")}</ol></nav>
<article class="article-body">${body}</article></div>
${next ? `<a class="next next--essay" href="${base}${esc(next.href)}" aria-label="Next essay: ${esc(next.title)}"><span class="wrap"><span class="next__title">${esc(next.title)} <span aria-hidden="true">→</span></span></span></a>` : ""}
<p class="wrap end"><a href="${base}essays.html">Back to Essays</a></p>`,
  };
}
