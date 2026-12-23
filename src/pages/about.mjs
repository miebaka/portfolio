import { SITE } from "../../data/site.js";
import { cvLink } from "../layout.mjs";
import { esc, url } from "../lib.mjs";
import { ledger } from "../components/sections.mjs";

const photo = (base) => `<picture><source type="image/avif" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.avif 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.avif 1200w" sizes="(max-width: 48em) 90vw, 30vw"><source type="image/webp" srcset="${base}assets/images/optimized/miebaka-joshua-profile-600.webp 600w, ${base}assets/images/optimized/miebaka-joshua-profile-1200.webp 1200w" sizes="(max-width: 48em) 90vw, 30vw"><img src="${base}assets/images/optimized/miebaka-joshua-profile-600.webp" width="1200" height="1500" alt="Miebaka Joshua, brand and visual designer, photographed in Lagos." loading="eager" fetchpriority="high" decoding="async"></picture>`;

const ELSEWHERE = SITE.socials.filter((s) => s.label !== "X");

export default {
  path: "about.html",
  key: "about",
  body: (base) => `<section class="wrap about-hero" aria-labelledby="about-title">
<div><h1 id="about-title">I turn hard-to-explain ideas into brands people can recognise and use.</h1><p class="about-hero__role">Brand and visual designer, Lagos.</p><p class="about-hero__actions">${cvLink(base, "pill")}<a class="pill" href="${base}work.html">See the work</a></p></div>
<figure>${photo(base)}</figure></section>

<section class="wrap about-row" aria-labelledby="about-me-title"><h2 id="about-me-title">About me</h2>
<div class="prose">
<p>I’m a brand and visual designer based in Lagos, Nigeria, currently working as a marketing designer at Rise.</p>
<p>When a brief is unclear or a brand has to work across many channels, I help the team decide what matters before anyone spends time decorating the problem.</p>
<p>I started during NYSC in 2017, then learned through years of making, presenting, printing, revising and getting better.</p>
<p>Today, as the sole marketing designer at Rise, I work across six marketing teams. I balance competing briefs, align creative decisions with stakeholders and maintain a consistent visual system. My practice also includes setting creative standards and helping other designers apply them.</p>
<p>My work connects creative decisions to the everyday realities of campaigns, production and handoff: make the case for an idea, give it form, then leave the next person with something they can actually use.</p>
</div>
<dl class="facts facts--stack"><div><dt>Based</dt><dd>Lagos, Nigeria</dd></div><div><dt>Working since</dt><dd>2017</dd></div><div><dt>Elsewhere</dt><dd>${ELSEWHERE.map((s) => `<a class="link" href="${url(s.href)}">${esc(s.label)}</a>`).join(" ")}</dd></div></dl></section>

<section class="wrap about-row" aria-labelledby="do-title"><h2 id="do-title">What I do</h2><div class="prose prose--large">
<p>I help teams build brand identities, campaigns and visual systems that remain recognisable as they grow. Strategy clarifies the decision; art direction gives it form; production makes it usable.</p>
<p>The strongest projects usually begin with one useful decision. A pause. Access. Appetite. Once that decision is clear, typography, imagery, motion and applications can belong to the same idea.</p></div></section>

<section class="wrap about-row" aria-labelledby="how-title"><h2 id="how-title">How I work</h2>
<ol class="principles plain"><li><span aria-hidden="true">01</span><h3>Ask the annoying question early.</h3><p>If nobody can explain the idea plainly, a better typeface will not rescue it.</p></li>
<li><span aria-hidden="true">02</span><h3>Make one decision carry the weight.</h3><p>A useful filter makes the next hundred choices less arbitrary.</p></li>
<li><span aria-hidden="true">03</span><h3>Stay for the unglamorous part.</h3><p>The handoff, file name, printer and next person using the system all count.</p></li></ol></section>

<section class="wrap about-row" aria-labelledby="exp-title"><h2 id="exp-title">Work experience</h2>${ledger(SITE.experience, base, 4)}</section>
<section class="wrap about-row" aria-labelledby="vol-title"><h2 id="vol-title">Volunteering</h2>${ledger(SITE.volunteering, base, 3)}</section>

<section class="wrap about-close"><p>If you are hiring a designer or shaping a project that needs a clear point of view, <a class="link" href="${base}contact.html">bring me the brief</a> or <a class="link" href="${base}work.html">see the decisions in the work</a>.</p></section>`,
};
