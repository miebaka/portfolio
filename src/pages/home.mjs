import { SITE } from "../../data/site.js";
import { rack } from "../components/rack.mjs";
import { services, clients } from "../components/sections.mjs";

const portrait = (base) => `<picture><source type="image/avif" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.avif 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.avif 1200w" sizes="(max-width: 48em) 90vw, 35vw"><source type="image/webp" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.webp 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.webp 1200w" sizes="(max-width: 48em) 90vw, 35vw"><img src="${base}assets/images/optimized/miebaka-joshua-profile-600.webp" alt="Miebaka Joshua" width="1200" height="1500" loading="lazy" decoding="async"></picture>`;

export default {
  path: "index.html",
  key: "home",
  body: (base) => `<section class="hero" aria-labelledby="hero-title">
<div class="hero__name"><div class="signature" aria-hidden="true"></div></div>
<div class="hero__story"><h1 id="hero-title"><span>Your brand,</span> <span>from billboard</span> <span>to browser.</span></h1>
<p class="hero__intro">I’m Miebaka Joshua. I design identities and campaigns that keep your brand recognisable wherever people meet it.</p>
<div class="hero__actions"><a class="cue" href="#selected-work"><span>View selected work</span><span class="cue__ring" aria-hidden="true">↓</span></a><a class="hero__contact" href="${base}contact.html">Start a conversation ↗</a></div></div>
</section>


<section class="wrap home-rack" id="selected-work" aria-labelledby="selected-work-title"><div class="section__head"><div><h2 id="selected-work-title">Selected work</h2></div><a class="arrow-link" href="${base}work.html">Explore all work ↗</a></div>${rack(base, { featuredOnly: true })}</section>

<section class="wrap section home-method" id="method" aria-labelledby="method-title"><div class="section__head"><div><h2 id="method-title">How I work</h2></div><a class="arrow-link" href="${base}process.html">See the full process ↗</a></div><ol class="home-method__steps plain"><li><span aria-hidden="true">01</span><h3>Understand what matters.</h3><p>Find the business problem, audience and constraints before deciding what needs designing.</p></li><li><span aria-hidden="true">02</span><h3>Choose a direction.</h3><p>Turn the findings into a focused creative idea and make the trade-offs clear.</p></li><li><span aria-hidden="true">03</span><h3>Make it work.</h3><p>Build and refine the assets and rules so they hold up beyond the first presentation.</p></li></ol></section>

<section class="profile" id="profile" aria-labelledby="about-title"><div class="wrap profile__grid">
<div class="profile__copy"><h2 id="about-title" class="eyebrow">Miebaka Joshua</h2>
<p class="profile__lead">At Rise, I’m one designer working across six marketing teams.</p>
<p>I bring more than eight years of practice across brand identity, campaigns and production.</p>
<p>I also lead and train designers in my church community, turning creative direction into systems other people can use.</p>
<a class="pill" href="${base}about.html">More about me</a></div>
<figure class="profile__portrait">${portrait(base)}</figure>
</div></section>

<section class="wrap section" id="what-i-do" aria-labelledby="what-i-do-title">
<div class="section__head"><h2 id="what-i-do-title">What I design</h2><a class="arrow-link" href="${base}process.html">See how I work</a></div>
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
