/* A short branded loading cue, never a simulated progress bar or minimum wait. */
import { isMotionReduced } from "./motion-language.js";

export function renderPageLoaderMarkup() {
  return '<div class="page-loader" aria-hidden="true"><div class="page-loader__panel"></div><div class="page-loader__ui"><span class="page-loader__mark"></span><span class="page-loader__count">Loading</span></div></div>';
}
export function initPageLoader() {
  const root = document.documentElement;
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  let el = document.querySelector(".page-loader");
  if (isMotionReduced(root, query) || location.hash || !document.fonts || document.fonts.status === "loaded" || document.hidden) {
    el?.remove(); return;
  }
  if (!el) {
    document.body.insertAdjacentHTML("afterbegin", renderPageLoaderMarkup());
    el = document.querySelector(".page-loader");
  }
  let opened = false, deadline, removal;
  const cleanup = () => {
    clearTimeout(deadline); clearTimeout(removal);
    el.remove();
    document.removeEventListener("keydown", interrupt);
    document.removeEventListener("pointerdown", interrupt);
    document.removeEventListener("visibilitychange", onVisibility);
    query.removeEventListener?.("change", onPreference);
    window.removeEventListener("pageshow", onPageShow);
    observer.disconnect();
  };
  const interrupt = () => { opened = true; cleanup(); };
  const onVisibility = () => { if (document.hidden) interrupt(); };
  const onPreference = () => { if (isMotionReduced(root, query)) interrupt(); };
  const onPageShow = event => { if (event.persisted) interrupt(); };
  const observer = new MutationObserver(onPreference);
  const release = () => {
    if (opened) return;
    opened = true;
    clearTimeout(deadline);
    el.classList.add("is-opening");
    removal = setTimeout(cleanup, 260);
  };
  observer.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  query.addEventListener?.("change", onPreference);
  document.addEventListener("keydown", interrupt);
  document.addEventListener("pointerdown", interrupt, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pageshow", onPageShow);
  deadline = setTimeout(release, 500);
  document.fonts.ready.then(release, release);
}
