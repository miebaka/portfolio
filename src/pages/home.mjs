import { SITE } from "../../data/site.js";
import { readFileSync } from "node:fs";
import { esc, url } from "../lib.mjs";
import { published } from "../components/rack.mjs";
import { services, clients, picture, plates } from "../components/sections.mjs";

const experiments = JSON.parse(readFileSync(new URL("../../assets/experiments/manifest.json", import.meta.url), "utf8"));
const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const count = (n, noun) => `${NUMBERS[n] ?? n} ${noun}${n === 1 ? "" : "s"}`;

const portrait = (base) => `<picture><source type="image/avif" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.avif 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.avif 1200w" sizes="(max-width: 48em) 90vw, 35vw"><source type="image/webp" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.webp 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.webp 1200w" sizes="(max-width: 48em) 90vw, 35vw"><img src="${base}assets/images/optimized/miebaka-joshua-profile-600.webp" alt="Miebaka Joshua" width="1200" height="1500" loading="lazy" decoding="async"></picture>`;

export default {
  path: "index.html",
  key: "home",
  body: (base) => `<section class="hero" aria-labelledby="hero-title">
<div class="hero__story"><h1 id="hero-title">Your ideas deserve to work in the real world.</h1><p class="hero__intro">I’m Miebaka Joshua, a brand and visual designer in Lagos. I build identities and campaigns for screens, packaging and public spaces.</p><div class="hero__actions"><a class="cue" href="#selected-work"><span>View selected work</span><span class="cue__ring" aria-hidden="true">↓</span></a><a class="hero__contact" href="${base}contact.html">Start a conversation ↗</a></div></div>
</section>

<section class="wrap home-plates" id="selected-work" aria-labelledby="selected-work-title">
<h2 class="sr-only" id="selected-work-title">Selected work</h2>
${plates(published().filter((project) => project.featured), base)}
<a class="arrow-link" href="${base}work.html">Explore all work ↗</a>
</section>

<section class="section section--tight" aria-labelledby="clients-title"><div class="wrap"><h2 id="clients-title" class="section__title--center">Teams I’ve worked with</h2></div>${clients()}</section>

<section class="wrap section" id="what-i-do" aria-labelledby="what-i-do-title">
<div class="section__head"><h2 id="what-i-do-title">What I do.</h2><a class="arrow-link" href="${base}process.html">See how I work</a></div>
${services()}
</section>

<section class="profile" id="profile" aria-labelledby="about-title"><div class="wrap profile__grid">
<div class="profile__copy"><h2 id="about-title" class="sr-only">The person behind the work.</h2>
<p class="profile__lead">I design for the people who use the brand every day.</p>
<p>I’m the marketing designer at Rise, where I work with six teams. Over the past eight years, I’ve designed brand identities, campaigns and printed materials.</p>
<p>I also lead and train designers in my church community, turning creative direction into systems other people can use.</p>
<a class="pill" href="${base}about.html">More about me</a></div>
<figure class="profile__portrait">${portrait(base)}</figure>
</div></section>

<section class="wrap section" aria-labelledby="beyond-title">
<h2 id="beyond-title">Beyond client work.</h2>
<div class="beyond">
<a href="${base}experiments.html">${picture({ src: "experiment-wada-sanzo-study-264", alt: "", w: 1080, h: 1350, base, sizes: "(max-width: 48em) 100vw, 30vw" })}<h3>Visual Experiments</h3><p>${esc(count(experiments.length, "poster"))} and studies in colour, type and composition.</p></a>
<div class="beyond__essays"><h3><a href="${base}essays.html">Essays</a></h3><ul class="plain">${SITE.writing.map((w) => `<li><a href="${base}${url(w.href)}"><strong>${esc(w.title)}</strong><span>${esc(w.summary)}</span><small>${esc(w.readingTime)}</small></a></li>`).join("")}</ul></div>
</div></section>

<section class="wrap home-close" aria-labelledby="home-close-title"><h2 id="home-close-title">What are you working on?</h2><p>Tell me about the project, who it’s for and when you need it. If you’re hiring, I’d love to hear about the team.</p><a class="pill" href="${base}contact.html">Start a conversation ↗</a></section>`,
};
