/* Pure footer component shared by the browser and static build. */
import { navigation } from "../../data/navigation.js";
import { SITE } from "../../data/site.js";
import { escapeHTML as esc, safeURL } from "../utilities/dom.js";

const footerOrder = ["work", "explorations", "about", "writing", "process", "contact", "accessibility", "privacy"];
const externalLabels = new Set(["Behance", "LinkedIn", "Instagram", "X"]);

export function renderFooterMarkup({ site = SITE, base = "", currentPath = "index.html", year = new Date().getFullYear() } = {}) {
  const explore = footerOrder.map(key => navigation.routes.find(item => item.key === key)).filter(Boolean).map(item => {
    const stem = item.href.replace(/\.html$/u, "");
    const current = currentPath === item.href || currentPath.startsWith(stem + "/");
    return '<a href="' + base + esc(item.href) + '"' + (current ? ' aria-current="page"' : "") + '>' + esc(item.label) + '</a>';
  }).join("");
  const socials = (site.socials || []).filter(item => externalLabels.has(item.label)).map(item =>
    '<a href="' + safeURL(item.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(item.label) + ', external site">' + esc(item.label) + '</a>'
  ).join("");
  const group = (className, label, content) => '<div class="site-footer__group ' + className + '><div class="site-footer__links" aria-label="' + esc(label) + '">' + content + '</div></div>';
  const subject = safeURL("mailto:" + site.email + "?subject=Let%27s%20work%20together");
  return '<div class="site-footer__panel">' +
    '<div class="site-footer__top"><p class="site-footer__eyebrow">Hiring a designer or building a brand?</p><h2>Let’s make the right idea work.</h2></div>' +
    '<nav class="site-footer__groups" aria-label="Footer links"><div class="site-footer__email-actions"><a class="site-footer__start" href="' + subject + '">' + esc(site.email) + ' </a></div>' +
    group("site-footer__explore", "Explore", explore) + group("site-footer__socials", "Social", socials) + '</nav>' +
    '<div class="site-footer__bottom"><span>© ' + year + ' ' + esc(site.name) + '</span></div></div><div class="site-footer__signature" aria-hidden="true"></div>';
}
