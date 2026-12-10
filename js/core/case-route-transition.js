/* Native navigation starts immediately. No artificial curtain or click interception. */
import { isMotionReduced } from "./motion-language.js";

export function navigateToCase(url) {
  window.location.assign(url);
}

export function initCaseRouteTransitions() {
  const root = document.documentElement;
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  let keyboardNavigation = false;
  document.addEventListener("click", event => {
    const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!anchor || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
    const url = new URL(anchor.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    keyboardNavigation = event.detail === 0;
  });
  window.addEventListener("pageswap", event => {
    if (keyboardNavigation || isMotionReduced(root, query)) event.viewTransition?.skipTransition();
  });
  window.addEventListener("pageshow", () => { keyboardNavigation = false; });
  window.addEventListener("pagereveal", event => {
    if (isMotionReduced(root, query)) event.viewTransition?.skipTransition();
  });
}
