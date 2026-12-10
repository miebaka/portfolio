/* Render — site footer: location, navigation, socials and the legal line. */
import { SITE } from "../../data/site.js";
import { mount, basePath } from "../utilities/dom.js";
import { MOUNT } from "../core/contract.js";
import { renderFooterMarkup } from "./footer-markup.js";

export function renderFooter() {
  const el = mount(MOUNT.FOOTER);
  if (!el) return;
  const currentPath = (globalThis.location?.pathname || "").replace(/^\/+|\/+$/gu, "") || "index.html";
  el.className = "site-footer";
  el.innerHTML = renderFooterMarkup({ site: SITE, base: basePath(), currentPath });
}
