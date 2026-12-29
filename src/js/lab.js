import { playCue } from "./sound.js";

/* Experiments: scroll-snap poster strip with arrows, keys, and an index dialog. */
export function initLab() {
  const lab = document.querySelector("[data-lab]");
  if (!lab) return;
  const view = lab.querySelector("[data-lab-viewport]");
  const items = [...lab.querySelectorAll(".poster")];
  const title = lab.querySelector("[data-lab-title]"), kind = lab.querySelector("[data-lab-kind]");
  const count = lab.querySelector("[data-lab-count]"), status = lab.querySelector("[data-lab-status]");
  const dialog = lab.querySelector("dialog");
  const previous = lab.querySelector("[data-lab-prev]"), next = lab.querySelector("[data-lab-next]");
  const reduced = () => document.documentElement.dataset.motion === "reduced";
  let current = 0;
  const go = (i, event) => {
    i = Math.max(0, Math.min(items.length - 1, i));
    if (i !== current) playCue("select", event);
    view.scrollTo({ left: items[i].offsetLeft - (view.clientWidth - items[i].clientWidth) / 2, behavior: reduced() ? "auto" : "smooth" });
  };
  const sync = () => {
    const mid = view.scrollLeft + view.clientWidth / 2;
    let best = 0, dist = Infinity;
    items.forEach((el, i) => { const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
    if (view.scrollLeft < 4) best = 0;
    else if (view.scrollLeft + view.clientWidth >= view.scrollWidth - 4) best = items.length - 1;
    if (best === current && title.dataset.ready) return;
    current = best; title.dataset.ready = "1";
    items.forEach((item, i) => {
      item.classList.toggle("is-current", i === best);
      if (i === best) item.querySelector("a").setAttribute("aria-current", "true");
      else item.querySelector("a").removeAttribute("aria-current");
    });
    previous.setAttribute("aria-disabled", String(best === 0));
    next.setAttribute("aria-disabled", String(best === items.length - 1));
    lab.style.setProperty("--lab-progress", `${(best + 1) / items.length * 100}%`);
    title.textContent = items[best].dataset.title; kind.textContent = items[best].dataset.kind;
    count.textContent = String(best + 1).padStart(2, "0");
    status.textContent = `${items[best].dataset.title}, ${best + 1} of ${items.length}`;
  };
  let frame = 0;
  view.addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; sync(); }); }, { passive: true });
  previous.addEventListener("click", (e) => { if (current > 0) go(current - 1, e); });
  next.addEventListener("click", (e) => { if (current < items.length - 1) go(current + 1, e); });
  view.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1, e); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1, e); }
    if (e.key === "Home") { e.preventDefault(); go(0, e); }
    if (e.key === "End") { e.preventDefault(); go(items.length - 1, e); }
  });
  lab.querySelector("[data-lab-open]")?.addEventListener("click", (e) => { dialog.showModal(); playCue("open", e); });
  lab.querySelector("[data-lab-close]")?.addEventListener("click", (e) => { playCue("close", e); dialog.close(); });
  dialog?.addEventListener("cancel", (e) => playCue("close", e));
  dialog?.addEventListener("click", (e) => { if (e.target === dialog) { playCue("close", e); dialog.close(); } });
  lab.querySelectorAll("[data-lab-jump]").forEach((b) => b.addEventListener("click", () => { dialog.close(); go(Number(b.dataset.labJump)); }));
  sync();
}
