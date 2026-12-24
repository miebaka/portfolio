import { SITE } from "../../data/site.js";
import { rack } from "../components/rack.mjs";
import { services, clients, picture, plates } from "../components/sections.mjs";

/* The work itself, straight after the folders: [case, image, label]. */
const PLATES = [
  [["tedx-rsu", "tedx-rsu-campus-banner", "campus banner"]],
  [["chopbox", "chopbox-campaign", "proposed campaign"], ["tedx-rsu", "tedx-rsu-merch", "merchandise"], ["chopbox", "chopbox-billboard", "proposed out of home"]],
  [["rivo", "rivo-stationery", "stationery visualisation"]],
];

const portrait = (base) => `<picture><source type="image/avif" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.avif 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.avif 1200w" sizes="(max-width: 48em) 90vw, 35vw"><source type="image/webp" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.webp 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.webp 1200w" sizes="(max-width: 48em) 90vw, 35vw"><img src="${base}assets/images/optimized/miebaka-joshua-profile-600.webp" alt="Miebaka Joshua" width="1200" height="1500" loading="lazy" decoding="async"></picture>`;

export default {
  path: "index.html",
  key: "home",
  body: (base) => `<section class="hero" aria-labelledby="hero-title">
<div class="hero__story"><h1 id="hero-title">Your ideas deserve to work in the real world.</h1><p class="hero__intro">I help ambitious teams turn clear ideas into brands, campaigns and visual systems built for real-world use.</p><div class="hero__actions"><a class="cue" href="#selected-work"><span>View selected work</span><span class="cue__ring" aria-hidden="true">↓</span></a><a class="hero__contact" href="${base}contact.html">Start a conversation ↗</a></div></div>
</section>

<section class="wrap home-challenge" aria-labelledby="challenge-title"><div class="home-challenge__grid"><h2 id="challenge-title" class="gap"><span>The gap between a good idea</span> <span class="gap__far">and its execution</span> <span>shouldn't be this wide.</span></h2><div class="home-challenge__detail"><p>Even strong ideas lose their way when the message is unclear, the visuals don't connect or the system doesn't hold up across teams and channels.</p><p>I work across strategy, design and production to help close that gap.</p></div></div></section>

<section class="wrap home-rack" id="selected-work" aria-labelledby="selected-work-title"><div class="section__head"><h2 id="selected-work-title">Work built to solve something.</h2><p class="section__note">Not just what the work looked like, but what needed to change and the decisions that shaped it.</p></div>${rack(base, { featuredOnly: true })}</section>

<div class="home-plates">${plates(PLATES, base)}<p class="wrap home-plates__more"><a class="arrow-link" href="${base}work.html">Explore all work ↗</a></p></div>

<section class="home-clients" aria-labelledby="clients-title"><div class="wrap"><h2 id="clients-title">Teams I’ve worked with</h2></div>${clients()}</section>

<section class="wrap section home-services" id="what-i-do" aria-labelledby="what-i-do-title">
<div class="section__head"><h2 id="what-i-do-title">What we can solve together.</h2><a class="arrow-link" href="${base}process.html">See how I work</a></div>
${services()}
</section>

<section class="wrap section home-method" id="method" aria-labelledby="method-title"><div class="section__head"><h2 id="method-title">From a clear idea to something your team can use.</h2><a class="arrow-link" href="${base}process.html">See the full process ↗</a></div><ol class="home-method__steps plain"><li><span aria-hidden="true">01</span><h3>Understand what matters.</h3><p>Find the business problem, audience and constraints before deciding what needs designing.</p></li><li><span aria-hidden="true">02</span><h3>Choose a direction.</h3><p>Turn the findings into a focused creative idea and make the trade-offs clear.</p></li><li><span aria-hidden="true">03</span><h3>Make it work.</h3><p>Build and refine the assets and rules so they hold up beyond the first presentation.</p></li></ol></section>

<section class="profile" id="profile" aria-labelledby="about-title"><div class="wrap profile__grid">
<figure class="profile__portrait">${portrait(base)}</figure>
<div class="profile__copy"><h2 id="about-title" class="sr-only">The person behind the work.</h2>
<p class="profile__lead">I care as much about why something works as how it looks.</p>
<p>As the marketing designer at Rise, I work across six marketing teams. I bring more than eight years of practice across brand identity, campaigns and production.</p>
<p>I also lead and train designers in my church community, turning creative direction into systems other people can use.</p>
<a class="pill" href="${base}about.html">More about me</a></div>
</div></section>

<section class="wrap section home-beyond" aria-labelledby="beyond-title">
<h2 id="beyond-title">Beyond client work.</h2>
<div class="beyond">
<a href="${base}experiments.html">${picture({ src: "experiment-gcfr", alt: "", w: 1080, h: 1350, base, sizes: "(max-width: 48em) 100vw, 50vw" })}<div><h3>Visual Experiments</h3><p>Seven posters and studies made for the sake of the idea, not a brief.</p></div></a>
<a href="${base}essays.html">${picture({ src: "swoosh-dream-crazy", alt: "", w: 1080, h: 608, base, sizes: "(max-width: 48em) 100vw, 50vw" })}<div><h3>Essays</h3><p>Two essays on brand critique and designing for disability. Latest: When the Swoosh Lost Its Soul.</p></div></a>
</div></section>

<section class="wrap home-close" aria-labelledby="home-close-title"><h2 id="home-close-title">Let's make your next good idea work.</h2><div class="home-close__ask"><p>Building a brand, growing a creative team or working through a difficult brief? Tell me what you need to make clearer.</p><a class="btn" href="${base}contact.html">Start a conversation ↗</a></div></section>`,
};
