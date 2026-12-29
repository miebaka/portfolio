/* Pointer-local light. Every effect is optional. */
const root = document.documentElement;
const enabled = () => root.dataset.motion === "full";

export function initPointerLight() {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const work = document.querySelector(".hero__work");
  if (work) {
    const tint = (tile) => {
      if (!enabled() || !tile) { work.style.removeProperty("--work-tint"); return; }
      work.style.setProperty("--work-tint", getComputedStyle(tile).getPropertyValue("--tone").trim());
    };
    work.querySelectorAll(".hero__tile").forEach((tile) => {
      tile.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse" && fine.matches) tint(tile); });
      tile.addEventListener("focus", () => tint(tile));
    });
    work.addEventListener("pointerleave", () => tint(work.querySelector(".hero__tile:focus-visible")));
    work.addEventListener("focusout", (event) => {
      if (!work.contains(event.relatedTarget)) tint(work.querySelector(".hero__tile:hover"));
    });
    new MutationObserver(() => { if (!enabled()) tint(null); }).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  }
  const targets = document.querySelectorAll(".hero, .folder__front");
  targets.forEach((target) => {
    let frame = 0, x = 0, y = 0;
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      target.style.removeProperty("--pointer-x");
      target.style.removeProperty("--pointer-y");
      target.style.removeProperty("--pointer-active");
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
        target.style.setProperty("--pointer-active", "1");
      });
    }, { passive: true });
    target.addEventListener("pointerleave", reset);
    target.addEventListener("pointercancel", reset);
    fine.addEventListener("change", reset);
    new MutationObserver(() => { if (!enabled()) reset(); }).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  });
}
