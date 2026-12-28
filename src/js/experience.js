/* Native navigation, shared artwork and pointer-local light. Every effect is optional. */
const root = document.documentElement;
const enabled = () => root.dataset.motion === "full";
const pagePath = (url) => {
  if (!url) return "";
  try { return new URL(url, location.href).pathname.replace(/\/$/, "").replace(/\.html$/, ""); }
  catch { return ""; }
};

/* The same artwork name is already used by the case cover and the next-project cover.
   Assign it to the corresponding visible folder only for the duration of a navigation. */
function matchingFolderArt(url) {
  const path = pagePath(url);
  if (!path) return null;
  const anchor = [...document.querySelectorAll("a.folder__link")].find((link) => pagePath(link.href) === path);
  if (!anchor || (!anchor.closest(".as-index") && !anchor.closest(".folder")?.classList.contains("is-active"))) return null;
  const image = anchor.querySelector(".folder__art img");
  if (!image?.naturalWidth) return null;
  const bounds = image.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0 || bounds.bottom <= 0 || bounds.top >= innerHeight) return null;
  const slug = new URL(image.src, location.href).pathname.match(/\/([a-z0-9-]+)-\d+\.(?:avif|webp|jpe?g)$/i)?.[1];
  return slug ? [image, `art-${slug}`] : null;
}

export function initNavigationMotion() {
  if (!("ViewTransition" in window)) return;
  let assigned;
  const clear = () => {
    if (assigned) assigned[0].style.removeProperty("view-transition-name");
    assigned = null;
  };
  const share = (transition, url) => {
    clear();
    if (!transition) return;
    if (!enabled()) { transition.skipTransition(); return; }
    assigned = matchingFolderArt(url);
    if (!assigned) return;
    const current = assigned;
    current[0].style.viewTransitionName = current[1];
    const finish = () => { if (assigned === current) clear(); };
    transition.finished.then(finish, finish);
  };
  addEventListener("pageswap", (event) => share(event.viewTransition, event.activation?.entry?.url));
  addEventListener("pagereveal", (event) => share(event.viewTransition, window.navigation?.activation?.from?.url));
  addEventListener("pageshow", (event) => { if (event.persisted) clear(); });
}

export function initPointerLight() {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const targets = document.querySelectorAll(".hero, .folder__front");
  targets.forEach((target) => {
    let frame = 0, x = 0, y = 0;
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      target.style.removeProperty("--pointer-x");
      target.style.removeProperty("--pointer-y");
    };
    target.addEventListener("pointermove", (event) => {
      if (!enabled() || !fine.matches || event.pointerType !== "mouse" || target.closest(".as-index")) return;
      x = event.clientX; y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = target.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const percent = (n) => `${Math.max(0, Math.min(100, n)).toFixed(2)}%`;
        target.style.setProperty("--pointer-x", percent((x - rect.left) / rect.width * 100));
        target.style.setProperty("--pointer-y", percent((y - rect.top) / rect.height * 100));
      });
    }, { passive: true });
    target.addEventListener("pointerleave", reset);
    target.addEventListener("pointercancel", reset);
    fine.addEventListener("change", reset);
  });
}
