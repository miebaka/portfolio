/* Process, Contact, Accessibility, Privacy and 404: short authored pages. */
import { siteConfig as site } from "../../data/site-config.js";
import { esc } from "../lib.mjs";

const head = (title, lede, meta) => `<section class="wrap page-head"><h1>${title}</h1>${meta ? `<p class="meta">${meta}</p>` : ""}${lede ? `<p class="lede">${lede}</p>` : ""}</section>`;
const mail = (text = site.email) => `<a class="link" href="mailto:${esc(site.email)}">${text}</a>`;

export const process = {
  path: "process.html", key: "process",
  body: (base) => `${head("Make the idea clear. Make the system useful")}
<section class="wrap section--tight"><div class="steps">
${[["01: Clarify", "We identify the problem, audience and constraints. Bring a summary, decision-makers, budget range, launch window and what isn’t working.", "work/rivo.html#decision", "Rivo Studio: the decision"],
["02: Choose", "We explore directions, weigh the trade-offs and agree on one.", "work/tedx-rsu.html#decision", "TEDx RSU: the decision"],
["03: Build", "We design it across the touchpoints you need, testing clarity and production as we go.", "work/rivo.html#system", "Rivo Studio: the system"],
["04: Hand off", "You get approved assets, rules and working files. Revisions and responsibilities are agreed before work begins.", "work/chopbox.html#survival", "ChopBox: the applications"]]
  .map(([h, p, href, label]) => `<article><h2>${h}</h2><div><p>${p}</p><p><a class="link" href="${base}${href}">${label}</a></p></div></article>`).join("")}
</div>
<div class="prose stack"><h2>Scope and timeline</h2><p>Timeline and fees depend on scope. Production, photography and development are scoped separately.</p></div></section>`,
};

export const contact = {
  path: "contact.html", key: "contact",
  body: (base, { emailOnly = false } = {}) => `${head("Bring the brief. I’ll help find the clearest next move")}
<section class="wrap contact" id="contact">
<dl class="contact__info"><dt>Email</dt><dd>${mail()}</dd><dt>Location</dt><dd>Lagos, Nigeria (UTC+1)</dd></dl>
<form class="form contact__form"${emailOnly ? ' data-contact-mode="email"' : ""} action="mailto:${esc(site.email)}" method="post" enctype="text/plain" aria-describedby="contact-handoff form-status">
<p class="form__brief">Tell me what needs doing, and when. A job description or unfinished brief is enough.</p>
<p class="form__note" id="contact-handoff">${emailOnly ? "This opens a draft in your email app. You still need to send it." : "Your message is kept if sending fails."}</p>
<div class="field"><label for="name">Name</label><input type="text" id="name" name="name" autocomplete="name" required><p class="field__error" id="name-error"></p></div>
<div class="field"><label for="email">Email</label><input type="email" id="email" name="email" autocomplete="email" required><p class="field__error" id="email-error"></p></div>
<div class="field"><label for="interest">What can I help with?</label><select id="interest" name="interest"><option value="">Choose an area (optional)</option><option value="brand-identity">Brand identity</option><option value="brand-strategy">Brand strategy</option><option value="visual-design">Visual and graphic design</option><option value="art-direction">Art direction</option><option value="print-production">Print and production</option><option value="design-role">Design role</option><option value="other">Something else</option></select><p class="field__error" id="interest-error"></p></div>
<div class="field"><label for="message">Message</label><textarea id="message" name="message" rows="5" maxlength="5000" required aria-describedby="message-help"></textarea><p class="field__help" id="message-help">For a project: goal, deliverables, timing. For a role: team, responsibilities, timeline.</p><p class="field__error" id="message-error"></p></div>
<div class="contact__trap" aria-hidden="true"><label for="website">Website</label><input type="text" id="website" name="website" tabindex="-1" autocomplete="off"></div>
<div class="contact__submit"><button class="btn" type="submit">${emailOnly ? "Open email draft" : "Start the conversation"}</button> <button type="button" class="pill" hidden data-copy-draft>Copy draft</button></div>
<p class="form__note"><a class="link" href="${base}privacy.html">How your message is handled</a></p>
<div class="form-result"><svg class="form-success-mark" viewBox="0 0 64 28" aria-hidden="true"><path d="M2 17c9 2 18 4 27 3 11-1 20-6 33-18"/></svg><p class="form-status" id="form-status" role="status" aria-live="polite" aria-atomic="true"></p></div>
<noscript><p class="form__note">Submitting opens your email app with these details, or email ${mail()}.</p></noscript>
</form></section>`,
};

export const accessibility = {
  path: "accessibility.html", key: "accessibility",
  body: (base) => `${head("Access is part of the work, including this site", "If something gets in the way, tell me and I will investigate it.")}
<section class="wrap section--tight"><div class="prose stack">
<h2>The standard I work toward</h2><p>WCAG 2.2 Level AA. This is an aim, not a certification.</p>
<h2>What is supported</h2><p>Semantic headings and landmarks, visible keyboard focus, skip navigation and labelled forms. You can reduce animation with the Motion control at the foot of every page. Important content works without JavaScript.</p>
<h2>Known limitations</h2><p>The experiments gallery and project folders need JavaScript for their enhanced behaviour; the work is also available through ordinary links. Accessibility varies across devices and assistive technologies.</p>
<h2>Report a barrier</h2><p><a class="link" href="mailto:${esc(site.email)}?subject=Portfolio%20accessibility%20feedback">Email a description</a> with the page, device, browser and any assistive technology.</p></div></section>`,
};

export const privacy = {
  path: "privacy.html", key: "privacy",
  body: () => `${head("What this site keeps, and why", "No analytics, cookies, accounts or tracking pixels. Contact details are used only to reply to you.", "Last updated 24 December 2026.")}
<section class="wrap section--tight"><div class="prose stack">
<h2>On your device</h2>
<p>There are no advertising tags or third-party scripts. Nothing you do here is measured, profiled or sold.</p>
<p>The site can store your motion preference in local storage, and an unfinished contact message for the browser session. Both stay on your device, and clearing your browser data removes them.</p>
<h2>Contact messages</h2>
<p>The form collects your name, email address, optional area of interest and message. In email draft mode, your email app prepares the message and you decide whether to send it. When server delivery is configured, Resend processes it under <a class="link" href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">its privacy policy</a>.</p>
<p>To limit repeated attempts, the server converts your network address into a keyed, non-reversible identifier and keeps attempt times for 15 minutes. It logs request identifiers, response status, timing and provider result class, never your name, email address or message.</p>
<p>Messages stay in my inbox, with no fixed deletion period. I do not add you to a mailing list or sell your details.</p>
<h2>External links</h2>
<p>External sites have their own privacy practices.</p>
<p>Images and fonts are served from this domain, with one exception: Kiki-Joshua’s images, in its case study and the project folders, load from Behance’s image CDN, which receives browser requests for them.</p>
<h2>Hosting</h2>
<p>The site is hosted on Vercel, which receives IP addresses, device details and basic network logs, and handles them under <a class="link" href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">its privacy notice</a>.</p>
<h2>Your rights</h2>
<p>Email ${mail()} to ask what I hold or to delete a message you sent, subject to anything I must keep for legal or security reasons.</p></div></section>`,
};

export const notFound = {
  path: "404.html", key: "not-found", base: "/",
  body: () => `<section class="wrap page-head"><h1>Page not found</h1>
<p class="lede">The page may have moved.</p>
<ul class="plain not-found"><li><a class="pill" href="/work.html">Work</a></li><li><a class="pill" href="/about.html">About</a></li><li><a class="pill" href="/experiments.html">Experiments</a></li><li><a class="pill" href="/essays.html">Essays</a></li><li><a class="pill" href="/contact.html">Contact</a></li></ul></section>`,
};
