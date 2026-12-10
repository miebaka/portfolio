/* Pure footer component shared by the browser and static build. */
import { navigation } from "../../data/navigation.js";
import { SITE } from "../../data/site.js";
import { escapeHTML as esc, safeURL } from "../utilities/dom.js";

const externalLabels = new Set(["Behance", "LinkedIn", "Instagram", "X"]);

export function renderFooterMarkup({ site = SITE, base = "", currentPath = "index.html", year = new Date().getFullYear() } = {}) {
  const explore = navigation.routes.filter(item => item.includeIn?.includes("footer")).map(item => {
    const stem = item.href.replace(/\.html$/u, "");
    const current = currentPath === item.href || currentPath.startsWith(stem + "/");
    return '<a href="' + base + esc(item.href) + '"' + (current ? ' aria-current="page"' : "") + '>' + esc(item.label) + '</a>';
  }).join("");
  const socials = (site.socials || []).filter(item => externalLabels.has(item.label)).map(item =>
    '<a href="' + safeURL(item.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(item.label) + ', external site">' + esc(item.label) + '</a>'
  ).join("");
  const group = (className, label, content) => '<div class="site-footer__group ' + className + '"><p class="site-footer__group-label">' + esc(label) + '</p><div class="site-footer__links" role="group" aria-label="' + esc(label) + '">' + content + '</div></div>';
  const subject = safeURL("mailto:" + site.email + "?subject=Let%27s%20work%20together");
  return '<div class="site-footer__panel">' +
    '<div class="site-footer__lead"><p class="site-footer__eyebrow">Have a project in mind?</p><h2>Let’s talk about your next project.</h2><a class="site-footer__cta" href="' + subject + '">Start a conversation <span aria-hidden="true">↗</span></a></div>' +
    '<nav class="site-footer__groups" aria-label="Footer links">' +
    group("site-footer__explore", "Explore", explore) +
    group("site-footer__socials", "Elsewhere", socials) +
    '</nav>' +
    '<div class="site-footer__bottom"><span class="site-footer__place"><span>Lagos, Nigeria</span><span>Available worldwide</span></span><span>© ' + year + ' ' + esc(site.name) + '</span></div></div>';
}
