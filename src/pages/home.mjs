import { SITE } from "../../data/site.js";
import { readFileSync } from "node:fs";
import { esc, url } from "../lib.mjs";
import { rack } from "../components/rack.mjs";
import { services, clients, picture, plates } from "../components/sections.mjs";

const experiments = JSON.parse(readFileSync(new URL("../../assets/experiments/manifest.json", import.meta.url), "utf8"));
const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const count = (n, noun) => `${NUMBERS[n] ?? n} ${noun}${n === 1 ? "" : "s"}`;

/* The work itself, straight after the promise: [case, image, label]. */
const PLATES = [
  [["tedx-rsu", "tedx-rsu-campus-banner", "campus banner"], ["tedx-rsu", "tedx-rsu-merch", "merchandise"]],
  [["chopbox", "chopbox-campaign", "proposed campaign"], ["rivo", "rivo-stationery", "stationery visualisation"], ["chopbox", "chopbox-billboard", "proposed out of home"]],
];

const portrait = (base) => `<picture><source type="image/avif" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.avif 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.avif 1200w" sizes="(max-width: 48em) 90vw, 35vw"><source type="image/webp" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.webp 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.webp 1200w" sizes="(max-width: 48em) 90vw, 35vw"><img src="${base}assets/images/optimized/miebaka-joshua-profile-600.webp" alt="Miebaka Joshua" width="1200" height="1500" loading="lazy" decoding="async"></picture>`;

export default {
  path: "index.html",
  key: "home",
  body: (base) => `<section class="hero" aria-labelledby="hero-title">
<div class="hero__story"><h1 id="hero-title">Your ideas deserve to work in the real world.</h1><p class="hero__intro">I’m Miebaka Joshua, a brand and visual designer in Lagos and the marketing designer at Rise. I turn unclear briefs into brands, campaigns and visual systems that hold up in everyday use.</p><div class="hero__actions"><a class="cue" href="#selected-work"><span>View selected work</span><span class="cue__ring" aria-hidden="true">↓</span></a><a class="hero__contact" href="${base}contact.html">Start a conversation ↗</a></div></div>
</section>

<section class="wrap home-plates" aria-label="Selected images">${plates(PLATES, base)}</section>

<section class="wrap home-rack" id="selected-work" aria-labelledby="selected-work-title"><div class="section__head"><div><h2 id="selected-work-title">Work built to solve something.</h2><p class="home-rack__intro">Not just what the work looked like, but what needed to change and the decisions that shaped it.</p></div></div>${rack(base, { featuredOnly: true })}<a class="arrow-link" href="${base}work.html">Explore all work ↗</a></section>

<section class="section section--tight" aria-labelledby="clients-title"><div class="wrap"><h2 id="clients-title" class="section__title--center">Teams I’ve worked with</h2></div>${clients()}</section>

<section class="wrap home-challenge" aria-labelledby="challenge-title"><div class="home-challenge__grid"><h2 id="challenge-title">The gap between a good idea and its execution shouldn’t be this wide.</h2><div class="home-challenge__detail"><p>Even strong ideas lose their way when the message is unclear, the visuals don’t connect or the system doesn’t hold up across teams and channels.</p><p>I work across strategy, design and production to help close that gap.</p></div></div></section>

<section class="wrap section" id="what-i-do" aria-labelledby="what-i-do-title">
<div class="section__head"><h2 id="what-i-do-title">What we can solve together.</h2><a class="arrow-link" href="${base}process.html">See how I work</a></div>
${services()}
</section>

<section class="profile" id="profile" aria-labelledby="about-title"><div class="wrap profile__grid">
<div class="profile__copy"><h2 id="about-title" class="sr-only">The person behind the work.</h2>
<p class="profile__lead">I care as much about why something works as how it looks.</p>
<p>As the marketing designer at Rise, I work across six marketing teams. I bring more than eight years of practice across brand identity, campaigns and production.</p>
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

<section class="wrap home-close" aria-labelledby="home-close-title"><h2 id="home-close-title">Let’s make your next good idea work.</h2><p>Building a brand, growing a creative team or working through a difficult brief? Tell me what you need to make clearer.</p><a class="pill" href="${base}contact.html">Start a conversation ↗</a></section>`,
};
