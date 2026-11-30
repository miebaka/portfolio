/* A local, event-driven effect; never animates layout or runs an idle loop. */
export function initHeroPointer() {
  const hero = document.querySelector(".home-landing--gradient");
  const field = hero?.querySelector(".home-landing__pointer-field");
  if (!field) return;
  const root = document.documentElement;
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let frame = 0, pointer;
  const enabled = () => fine.matches && root.dataset.motion === "full" && !document.hidden;
  const reset = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    pointer = undefined;
    hero.removeAttribute("data-pointer-active");
  };
  const paint = () => {
    frame = 0;
    if (!pointer || !enabled()) return reset();
    const bounds = field.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return reset();
    field.style.setProperty("--hero-pointer-x", `${Math.max(0, Math.min(bounds.width, pointer.x - bounds.left))}px`);
    field.style.setProperty("--hero-pointer-y", `${Math.max(0, Math.min(bounds.height, pointer.y - bounds.top))}px`);
    hero.setAttribute("data-pointer-active", "");
  };
  hero.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || !enabled()) return reset();
    pointer = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
  hero.addEventListener("pointerleave", reset);
  hero.addEventListener("pointercancel", reset);
  fine.addEventListener("change", reset);
  document.addEventListener("visibilitychange", reset);
  window.addEventListener("pagehide", reset);
}
