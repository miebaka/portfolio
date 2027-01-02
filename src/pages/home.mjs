import { icon } from "../lib.mjs";
import { SITE } from "../../data/site.js";
import { rack } from "../components/rack.mjs";
import { services, clients, picture } from "../components/sections.mjs";

const portrait = (base) => picture({ src: "miebaka-joshua-profile", alt: "Miebaka Joshua", w: 1200, h: 1500, base, widths: [600, 1200], sizes: "(max-width: 48em) 90vw, 35vw" });

export default {
  path: "index.html",
  key: "home",
  body: (base) => `<section class="hero" aria-labelledby="hero-title">
<div class="hero__story"><h1 id="hero-title">Your ideas deserve brand identities and campaigns that work in the real world.</h1><p class="hero__intro">I’m <strong>Miebaka Joshua</strong>, a brand designer and art director. I give your team templates and guidelines to keep your brand consistent across print and digital.</p>
<div class="hero__actions"><a class="btn" href="${base}contact.html#contact">Start a project</a><a class="cue" href="#selected-work"><span>View selected work</span><span class="cue__ring" aria-hidden="true">${icon("diagonal")}</span></a></div></div>
</section>

<section class="home-clients" aria-labelledby="clients-title"><div class="wrap section__head"><h2 id="clients-title">Teams I’ve worked with</h2></div>${clients()}</section>

<section class="home-rack" id="selected-work" aria-labelledby="selected-work-title"><div class="wrap section__head"><h2 id="selected-work-title"><span class="heading-quiet">Work built</span> to solve something</h2></div>${rack(base, { featuredOnly: true })}</section>

<section class="profile" id="profile" aria-labelledby="about-title"><div class="wrap profile__grid">
<figure class="profile__portrait">${portrait(base)}</figure>
<div class="profile__copy"><h2 id="about-title" class="sr-only">The person behind the work</h2>
<p class="profile__lead">I care as much about why something works as how it looks</p>
<p>I design for <strong>six marketing teams at Rise</strong>, with <strong>more than eight years</strong> in brand identity, campaigns and production.</p>
<p>I also lead and train designers in my church community.</p>
<div class="profile__actions"><a class="pill" href="${base}about.html">More about me</a><a class="arrow-link" href="${base}${SITE.cv.href}" download>Download CV <span aria-hidden="true">${icon("download")}</span></a></div></div>
</div></section>

<section class="section home-services" id="what-i-do" aria-labelledby="what-i-do-title">
<div class="wrap section__head"><h2 id="what-i-do-title">What we can solve together</h2></div>
${services()}
</section>

<section class="wrap section home-method" id="method" aria-labelledby="method-title"><div class="home-method__grid"><div class="home-method__head"><h2 id="method-title"><span class="heading-quiet">From a clear idea</span> to something your team can use</h2><a class="arrow-link" href="${base}about.html#process">See the full process <span class="direction" aria-hidden="true">${icon("forward")}</span></a></div><ol class="principles plain"><li><span aria-hidden="true">01</span><h3>Understand what matters</h3><p>Find the problem, audience and constraints before designing.</p></li><li><span aria-hidden="true">02</span><h3>Choose a direction</h3><p>Turn the findings into one focused idea.</p></li><li><span aria-hidden="true">03</span><h3>Make it work</h3><p>Refine it until it holds up beyond the first presentation.</p></li></ol></div></section>

<section class="wrap section home-beyond" aria-labelledby="beyond-title">
<div class="section__head"><h2 id="beyond-title">Beyond client work</h2></div>
<div class="beyond">
<a href="${base}experiments.html" style="--ar:.8">${picture({ src: "experiment-gcfr", alt: "", w: 1080, h: 1350, base, sizes: "(max-width: 48em) 100vw, 50vw" })}<h3>Visual Experiments</h3></a>
<a href="${base}essays.html" style="--ar:1.776">${picture({ src: "swoosh-dream-crazy", alt: "", w: 1080, h: 608, base, sizes: "(max-width: 48em) 100vw, 50vw" })}<h3>Essays</h3></a>
</div></section>

<section class="wrap home-close" aria-labelledby="home-close-title"><h2 id="home-close-title"><span>Let’s make your next</span> <span>good idea work</span></h2><div class="home-close__ask"><p>Tell me what you need to make clearer.</p><a class="btn" href="${base}contact.html">Start a conversation <span class="direction" aria-hidden="true">${icon("forward")}</span></a></div></section>`,
};
