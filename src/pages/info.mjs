/* Process, Contact, Accessibility, Privacy and 404: short authored pages. */
import { siteConfig as site } from "../../data/site-config.js";
import { cvLink } from "../layout.mjs";
import { esc } from "../lib.mjs";

const head = (title, lede, meta) => `<section class="wrap page-head"><h1>${title}</h1>${meta ? `<p class="meta">${meta}</p>` : ""}${lede ? `<p class="lede">${lede}</p>` : ""}</section>`;
const mail = (text = site.email) => `<a class="link" href="mailto:${esc(site.email)}">${text}</a>`;

export const process = {
  path: "process.html", key: "process",
  body: (base) => `${head("Make the idea clear. Make the system useful.", "A simple path from an unclear brief to a system your team can use: clarify, choose, build, hand off.")}
<section class="wrap section--tight"><div class="steps">
${[["01: Clarify", "We identify the problem, audience, constraints and the decision the brief needs. Useful inputs include a project summary, decision-makers, budget range, launch window and examples of what is not working.", "work/rivo.html#decision", "Rivo Studio: from positioning problem to design decision"],
["02: Choose", "We explore viable creative directions, make trade-offs visible and agree on one clear direction before multiplying the work into more formats.", "work/tedx-rsu.html#decision", "TEDx RSU: the Pause creative decision"],
["03: Build", "We design the identity, campaign or communication system across the touchpoints the project needs, testing clarity and production constraints as it develops.", "work/rivo.html#system", "Rivo Studio: wordmark, palette and guidelines"],
["04: Hand off", "We deliver approved assets, rules and working files for practical use. Revision rounds, responsibilities and production needs are agreed before work begins.", "work/chopbox.html#survival", "ChopBox: proposed applications and production limits"]]
  .map(([h, p, href, label]) => `<article><h2>${h}</h2><p>${p}</p><p><a class="link" href="${base}${href}">${label}</a></p></article>`).join("")}
</div>
<div class="stack prose"><h2>Scope and timeline</h2><p>Timeline and fees depend on the agreed scope. Production, photography, development and other specialist services are scoped separately where needed.</p>
<p><a class="link" href="${base}contact.html">Bring me the brief</a>.</p></div></section>`,
};

export const contact = {
  path: "contact.html", key: "contact",
  body: (base) => `${head("Bring the brief. I’ll help find the clearest next move.")}
<section class="wrap contact" id="contact">
<dl class="contact__info"><dt>Email</dt><dd>${mail()}</dd><dt>Hiring?</dt><dd>${cvLink(base)}</dd><dt>Location</dt><dd>Lagos, Nigeria (WAT, UTC+1)</dd></dl>
<form class="form contact__form" action="mailto:${esc(site.email)}" method="post" enctype="text/plain" aria-describedby="contact-handoff form-status">
<p class="form__brief">Tell me what you are trying to make clear, what needs doing and when. A job description or unfinished brief is enough to start.</p>
<p class="form__note" id="contact-handoff">Prefer email? Use the address on this page. The form keeps your message if sending fails.</p>
<div class="field"><label for="name">Name</label><input type="text" id="name" name="name" autocomplete="name" required><p class="field__error" id="name-error"></p></div>
<div class="field"><label for="email">Email</label><input type="email" id="email" name="email" autocomplete="email" required><p class="field__error" id="email-error"></p></div>
<div class="field"><label for="interest">What can I help with?</label><select id="interest" name="interest" aria-describedby="interest-help"><option value="">Choose an area (optional)</option><option value="brand-identity">Brand identity</option><option value="brand-strategy">Brand strategy</option><option value="visual-design">Visual and graphic design</option><option value="art-direction">Art direction</option><option value="print-production">Print and production</option><option value="design-role">Design role</option><option value="other">Something else</option></select><p class="field__help" id="interest-help">Choose the closest match, or leave this blank.</p><p class="field__error" id="interest-error"></p></div>
<div class="field"><label for="message">Message</label><textarea id="message" name="message" rows="5" maxlength="5000" required aria-describedby="message-help" placeholder="What are you building? What work needs doing? When do you need it? What would success look like?"></textarea><p class="field__help" id="message-help">For a project, share the goal, deliverables and timing. For a role, share the team, responsibilities and hiring timeline. A rough outline is enough.</p><p class="field__error" id="message-error"></p></div>
<div class="contact__trap" aria-hidden="true"><label for="website">Website</label><input type="text" id="website" name="website" tabindex="-1" autocomplete="off"></div>
<div class="contact__submit"><button class="btn" type="submit">Start the conversation</button></div>
<p class="form__note"><a class="link" href="${base}privacy.html">How your message is handled</a></p>
<div class="form-result"><svg class="form-success-mark" viewBox="0 0 64 28" aria-hidden="true"><path d="M2 17c9 2 18 4 27 3 11-1 20-6 33-18"/></svg><p class="form-status" id="form-status" role="status" aria-live="polite" aria-atomic="true"></p></div>
<p class="form__rescue" data-draft-link hidden><a class="link" href="mailto:${esc(site.email)}">Open this message as an email draft</a></p>
<noscript><p class="form__note">Submitting opens your email app with these details. You can also email ${mail()} directly.</p></noscript>
</form></section>`,
};

export const accessibility = {
  path: "accessibility.html", key: "accessibility",
  body: (base) => `${head("Access is part of the work, including this site.", "This portfolio is designed to be usable with a keyboard, assistive technology and reduced motion preferences. If something gets in the way, tell me and I will investigate it.")}
<section class="wrap section--tight"><div class="prose stack">
<h2>The standard I work toward</h2><p>My target is WCAG 2.2 Level AA. This is an aim, not a claim of formal certification or complete conformance.</p>
<h2>What is supported</h2><p>Pages use semantic headings and landmarks, visible keyboard focus, skip navigation, native links and labelled forms. Visitors can reduce animation with the Motion control at the foot of every page, and important content should remain accessible without JavaScript.</p>
<h2>Known limitations</h2><p>The interactive experiments gallery and project folders rely on browser features and JavaScript for their enhanced behaviour. Core work and artwork are also offered through ordinary links and static alternatives. Accessibility varies across devices and assistive technologies.</p>
<h2>Report a barrier</h2><p>If a page is difficult to use, <a class="link" href="mailto:${esc(site.email)}?subject=Portfolio%20accessibility%20feedback">email a description</a>, including the page, device, browser and assistive technology if relevant. You can also use the <a class="link" href="${base}contact.html">contact page</a>.</p>
<p><a class="link" href="${base}privacy.html">Read the privacy notice</a>.</p></div></section>`,
};

export const privacy = {
  path: "privacy.html", key: "privacy",
  body: () => `${head("What this site keeps, and why.", "No analytics, cookies, accounts or tracking pixels. Contact details are used only to reply to your enquiry; the rest is explained below.", "Last updated 26 November 2026.")}
<section class="wrap section--tight"><div class="prose stack">
<h2>No analytics, no cookies, no accounts</h2>
<p>This site runs no analytics and sets no cookies. There is no tracking pixel, no advertising tag, and no third-party script of any kind. Nothing you do here is measured, profiled, or sold, and there is no account to create.</p>
<p>The site follows your system colour scheme and can store a motion preference in your browser’s local storage. That preference stays on your device, and clearing your browser data removes it.</p>
<h2>Contact messages</h2>
<p>The contact form collects your name, email address, optional area of interest and message so I can reply. In email draft mode, your email app prepares the message and you decide whether to send it. When server delivery is configured, Resend processes your submission under <a class="link" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">its privacy policy</a>.</p>
<p>For server delivery, the form includes an empty anti-spam field. To limit repeated attempts, the server converts your network address into a keyed, non-reversible identifier and keeps attempt times in a rolling 15-minute window. The contact service records request identifiers, response status, timing and provider result class for operational logging; it does not put your name, email address or message in those logs.</p>
<p>Accepted messages remain in my inbox so I can reply and keep the relevant correspondence. I do not add you to a mailing list or sell your details. I do not promise a fixed deletion period that the service does not currently enforce.</p>
<h2>External links</h2>
<p>External links open their respective websites, which have their own privacy practices.</p>
<p>Site images and the BDO Grotesk text fonts are served from this domain, with one exception: the Kiki-Joshua case study loads its images from Behance’s image CDN, which receives browser requests for them.</p>
<h2>Hosting</h2>
<p>The site is static and hosted on Vercel. Like any web host, Vercel receives request information such as IP address, device details and basic network logs when it serves the site. Vercel handles that information under <a class="link" href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">its privacy notice</a>. I do not run separate analytics or tracking on top of that hosting.</p>
<h2>Your rights, and how to use them</h2>
<p>You can ask what contact information I hold or ask me to delete a message you sent. I will handle that request through the email address below, subject to any information I must keep for legal or security reasons.</p>
<p>Questions about any of this go to ${mail()}.</p></div></section>`,
};

export const notFound = {
  path: "404.html", key: "not-found", base: "/",
  body: () => `<section class="wrap page-head"><h1>Page not found.</h1>
<p class="lede">The page may have moved. Browse <a class="link" href="/work.html">selected work</a>, return <a class="link" href="/index.html">home</a>, or <a class="link" href="/contact.html">contact me</a> if you were looking for something specific.</p>
<ul class="plain not-found"><li><a class="pill" href="/work.html">Work</a></li><li><a class="pill" href="/about.html">About</a></li><li><a class="pill" href="/experiments.html">Experiments</a></li><li><a class="pill" href="/essays.html">Essays</a></li><li><a class="pill" href="/contact.html">Contact</a></li></ul></section>`,
};
