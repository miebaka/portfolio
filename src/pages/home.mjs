import { SITE } from "../../data/site.js";
import { rack } from "../components/rack.mjs";
import { services, clients } from "../components/sections.mjs";
import { esc } from "../lib.mjs";

const portrait = (base) => `<picture><source type="image/avif" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.avif 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.avif 1200w" sizes="(max-width: 48em) 90vw, 35vw"><source type="image/webp" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.webp 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.webp 1200w" sizes="(max-width: 48em) 90vw, 35vw"><img src="${base}assets/images/optimized/miebaka-joshua-profile-600.webp" alt="Miebaka Joshua" width="1200" height="1500" loading="lazy" decoding="async"></picture>`;

export default {
  path: "index.html",
  key: "home",
  body: (base) => `<section class="hero" aria-labelledby="hero-title">
<div class="hero__name"><h1 id="hero-title" class="sr-only">Miebaka Joshua</h1><div class="signature" aria-hidden="true"></div></div>
<div class="hero__meta"><p>I build brands, campaigns and visual systems from clear ideas, and make them work in the real world.</p><a class="cue" href="#selected-work"><span>View selected work</span><span class="cue__ring" aria-hidden="true">↓</span></a></div>
</section>

<section class="wrap home-rack" id="selected-work" aria-label="Selected work">${rack(base, { featuredOnly: true })}</section>

<section class="profile" id="profile" aria-labelledby="about-title"><div class="wrap profile__grid">
<div class="profile__copy"><h2 id="about-title" class="eyebrow">Hi, I’m Miebaka.</h2>
<p class="profile__lead">When the brief is messy, I make the next decision easier: what to say, how it should look, and how the team will use it.</p>
<p>As the marketing designer at Rise, I work across six marketing teams. I bring more than eight years of practice across brand identity, campaigns and production.</p>
<p>I also lead and train designers in my church community, turning creative direction into systems other people can use.</p>
<a class="pill" href="${base}about.html">More about me</a></div>
<figure class="profile__portrait">${portrait(base)}</figure>
</div></section>

<section class="wrap section" id="what-i-do" aria-labelledby="what-i-do-title">
<div class="section__head"><h2 id="what-i-do-title">From the first decision to the last file.</h2><a class="arrow-link" href="${base}process.html">See how I work</a></div>
${services()}
</section>

<section class="section section--tight" aria-labelledby="clients-title"><div class="wrap"><h2 id="clients-title" class="section__title--center">Teams I’ve worked with</h2></div>${clients()}</section>

<section class="wrap section" aria-labelledby="beyond-title">
<h2 id="beyond-title">Beyond client work.</h2>
<div class="beyond">
<a href="${base}experiments.html"><img src="${base}assets/experiments/GCFR%20Serial%20Killer.webp" alt="" width="640" height="480" loading="lazy" decoding="async"><h3>Visual Experiments</h3><p>Seven posters and studies made for the sake of the idea, not a brief.</p></a>
<a href="${base}essays.html"><img src="${base}assets/images/optimized/swoosh-dream-crazy-540.jpg" alt="" width="540" height="405" loading="lazy" decoding="async"><h3>Essays</h3><p>Two essays on brand critique and designing for disability. Latest: When the Swoosh Lost Its Soul.</p></a>
</div></section>`,
};
