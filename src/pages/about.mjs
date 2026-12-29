import { SITE } from "../../data/site.js";
import { ledger } from "../components/sections.mjs";

const photo = (base) => `<picture><source type="image/avif" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.avif 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.avif 1200w" sizes="(max-width: 56em) 100vw, 50vw"><source type="image/webp" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.webp 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.webp 1200w" sizes="(max-width: 56em) 100vw, 50vw"><img src="${base}assets/images/optimized/miebaka-joshua-profile-600.webp" width="1200" height="1500" alt="Miebaka Joshua, brand and visual designer, photographed in Lagos." loading="eager" fetchpriority="high" decoding="async"></picture>`;

export default {
  path: "about.html",
  key: "about",
  body: (base) => `<section class="wrap about-hero" aria-labelledby="about-title">
<div><h1 id="about-title">I turn <span class="nowrap">hard-to-explain</span> ideas into brands people can recognise and use</h1><p class="about-hero__role">Brand and visual designer, Lagos.</p></div>
<figure>${photo(base)}</figure></section>

<section class="wrap about-row" aria-labelledby="about-me-title"><h2 id="about-me-title">About me</h2>
<div class="prose">
<p>When a brief is unclear or a brand has to work across many channels, I help the team decide what matters before anyone decorates the problem.</p>
<p>I started during NYSC in 2017 and learned by making, presenting, printing and revising.</p>
<p>Today, as the sole marketing designer at Rise, I balance briefs from six marketing teams within one visual system.</p>
</div></section>

<section class="wrap about-row" aria-labelledby="exp-title"><h2 id="exp-title">Work experience</h2>${ledger(SITE.experience, base)}</section>
<section class="wrap about-row" aria-labelledby="vol-title"><h2 id="vol-title">Volunteering</h2>${ledger(SITE.volunteering, base)}</section>

<section class="wrap about-row" aria-labelledby="do-title"><h2 id="do-title">What I do</h2><div class="prose prose--large">
<p>I help teams build brand identities, campaigns and visual systems that stay recognisable as they grow.</p>
<p>The strongest projects begin with one useful decision. A pause. Access. Appetite. Everything else follows.</p></div></section>

<section class="wrap about-row" aria-labelledby="how-title"><h2 id="how-title">How I work</h2>
<ol class="principles plain"><li><span aria-hidden="true">01</span><h3>Ask the annoying question early</h3><p>If nobody can explain the idea, a better typeface won’t rescue it.</p></li>
<li><span aria-hidden="true">02</span><h3>Make one decision carry the weight</h3><p>A useful filter makes the next hundred choices less arbitrary.</p></li>
<li><span aria-hidden="true">03</span><h3>Stay for the unglamorous part</h3><p>The handoff, file name, printer and next person all count.</p></li></ol></section>`,
};
