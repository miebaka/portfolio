/* Pointer-local light. Every effect is optional. */
const root = document.documentElement;
const enabled = () => root.dataset.motion === "full";

export function initPointerLight() {
  // Suppress decorative motion during a fast pass. Never alter scrolling itself.
  let previous = scrollY, time = performance.now(), settle;
  addEventListener("scroll", () => {
    const now = performance.now();
    const speed = Math.abs(scrollY - previous) / Math.max(now - time, 1);
    previous = scrollY;
    time = now;
    if (!enabled() || (speed < 1.1 && !root.hasAttribute("data-scanning"))) return;
    root.setAttribute("data-scanning", "");
    clearTimeout(settle);
    settle = setTimeout(() => root.removeAttribute("data-scanning"), 160);
  }, { passive: true });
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
    new MutationObserver(() => { if (!enabled()) reset(); }).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  });
}
