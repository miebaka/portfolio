import { readFileSync } from "node:fs";
import { SITE } from "../../data/site.js";
import { published, rack } from "../components/rack.mjs";
import { esc, token } from "../lib.mjs";
import { services, clients, picture } from "../components/sections.mjs";

const portrait = (base) => `<picture><source type="image/avif" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.avif 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.avif 1200w" sizes="(max-width: 48em) 90vw, 35vw"><source type="image/webp" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.webp 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.webp 1200w" sizes="(max-width: 48em) 90vw, 35vw"><img src="${base}assets/images/optimized/miebaka-joshua-profile-600.webp" alt="Miebaka Joshua" width="1200" height="1500" loading="lazy" decoding="async"></picture>`;

/* A contact sheet of existing work: the promise remains the first thing read,
   and each image provides a direct, native route into the archive. */
function heroWork(base) {
  const featured = published().filter((project) => project.featured).flatMap((project) => {
    const study = SITE.caseStudies[project.slug];
    const art = study.media.find((media) => media.src === study.hero);
    if (!art || art.remoteSrc) return [];
    return `<a class="hero__tile" data-art="${token(art.src)}" href="${base}work/${token(project.slug)}.html" aria-label="View ${esc(project.title)} case study" style="--tone:${esc(project.tone)};--ar:${(art.w / art.h).toFixed(4)}">${picture({ src: art.src, alt: "", w: art.w, h: art.h, base, sizes: "(max-width: 47.99em) 46vw, 34vw", widths: [540, 810], eager: true })}<span class="hero__tile-arrow" aria-hidden="true">↗</span></a>`;
  });
  // The first experiment is the first poster visitors encounter on the destination.
  const study = JSON.parse(readFileSync(new URL("../../assets/experiments/manifest.json", import.meta.url), "utf8"))[0];
  const experiments = `<a class="hero__tile hero__tile--experiment" style="--ar:${(study.w / study.h).toFixed(4)};--tone:var(--ref-ultramarine)" href="${base}experiments.html" aria-label="Visual Experiments"><picture><img src="${base}assets/experiments/${encodeURIComponent(study.file)}" alt="" width="${study.w}" height="${study.h}" loading="eager" decoding="async"></picture><span class="hero__tile-arrow" aria-hidden="true">↗</span></a>`;
  return `<div class="hero__work" role="group" aria-label="View selected work">${featured.slice(0, 3).join("")}${experiments}</div>`;
}

export default {
  path: "index.html",
  key: "home",
  body: (base) => `<section class="hero" aria-labelledby="hero-title">
<div class="hero__story"><h1 id="hero-title">Your ideas deserve to work in the real world</h1><p class="hero__intro">Hi, I’m Miebaka Joshua. I help teams turn clear ideas into brands, campaigns and visual systems.</p><a class="cue" href="#selected-work"><span>View selected work</span><span class="cue__ring" aria-hidden="true">↓</span></a></div>
${heroWork(base)}
</section>

<section class="wrap home-rack" id="selected-work" aria-labelledby="selected-work-title"><div class="section__head"><h2 id="selected-work-title">Work built to solve something</h2></div>${rack(base, { featuredOnly: true })}</section>

<section class="home-clients" aria-labelledby="clients-title"><div class="wrap section__head"><h2 id="clients-title">Teams I’ve worked with</h2></div>${clients()}</section>

<section class="wrap section home-services" id="what-i-do" aria-labelledby="what-i-do-title">
<div class="section__head"><h2 id="what-i-do-title">What we can solve together</h2></div>
${services()}
</section>

<section class="wrap section home-method" id="method" aria-labelledby="method-title"><div class="section__head"><h2 id="method-title">From a clear idea to something your team can use</h2><a class="arrow-link" href="${base}process.html">See the full process ↗</a></div><ol class="home-method__steps plain"><li><span aria-hidden="true">01</span><h3>Understand what matters</h3><p>Find the problem, audience and constraints before designing.</p></li><li><span aria-hidden="true">02</span><h3>Choose a direction</h3><p>Turn the findings into one focused idea.</p></li><li><span aria-hidden="true">03</span><h3>Make it work</h3><p>Refine it until it holds up beyond the first presentation.</p></li></ol></section>

<section class="profile" id="profile" aria-labelledby="about-title"><div class="wrap profile__grid">
<figure class="profile__portrait">${portrait(base)}</figure>
<div class="profile__copy"><h2 id="about-title" class="sr-only">The person behind the work</h2>
<p class="profile__lead">I care as much about why something works as how it looks</p>
<p>I design for six marketing teams at Rise, with more than eight years in brand identity, campaigns and production.</p>
<p>I also lead and train designers in my church community.</p>
<a class="pill" href="${base}about.html">More about me</a></div>
</div></section>

<section class="wrap section home-beyond" aria-labelledby="beyond-title">
<div class="section__head"><h2 id="beyond-title">Beyond client work</h2></div>
<div class="beyond">
<a href="${base}experiments.html" style="--ar:.8">${picture({ src: "experiment-gcfr", alt: "", w: 1080, h: 1350, base, sizes: "(max-width: 48em) 100vw, 50vw" })}<h3>Visual Experiments</h3></a>
<a href="${base}essays.html" style="--ar:1.776">${picture({ src: "swoosh-dream-crazy", alt: "", w: 1080, h: 608, base, sizes: "(max-width: 48em) 100vw, 50vw" })}<h3>Essays</h3></a>
</div></section>

<section class="wrap home-close" aria-labelledby="home-close-title"><h2 id="home-close-title"><span>Let’s make your next</span> <span>good idea work</span></h2><div class="home-close__ask"><p>Tell me what you need to make clearer.</p><a class="btn" href="${base}contact.html">Start a conversation ↗</a></div></section>`,
};
