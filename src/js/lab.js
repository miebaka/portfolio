/* Experiments: scroll-snap poster strip with arrows, keys, and an index dialog. */
export function initLab() {
  const lab = document.querySelector("[data-lab]");
  if (!lab) return;
  const view = lab.querySelector("[data-lab-viewport]");
  const items = [...lab.querySelectorAll(".poster")];
  const title = lab.querySelector("[data-lab-title]"), kind = lab.querySelector("[data-lab-kind]");
  const count = lab.querySelector("[data-lab-count]"), status = lab.querySelector("[data-lab-status]");
  const dialog = lab.querySelector("dialog");
  const reduced = () => document.documentElement.dataset.motion === "reduced";
  let current = 0;
  /* Quick repeated presses count from where the strip is heading, not where it is. */
  let target = null, settle = 0;
  const step = (by) => go((target ?? current) + by);
  const go = (i) => {
    i = target = Math.max(0, Math.min(items.length - 1, i));
    clearTimeout(settle); settle = setTimeout(() => { target = null; }, 700);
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
    title.textContent = items[best].dataset.title; kind.textContent = items[best].dataset.kind;
    count.textContent = String(best + 1).padStart(2, "0");
    status.textContent = `${items[best].dataset.title}, ${best + 1} of ${items.length}`;
  };
  let frame = 0;
  view.addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; sync(); }); }, { passive: true });
  lab.querySelector("[data-lab-prev]").addEventListener("click", () => step(-1));
  lab.querySelector("[data-lab-next]").addEventListener("click", () => step(1));
  view.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });
  lab.querySelector("[data-lab-open]")?.addEventListener("click", () => dialog.showModal());
  lab.querySelector("[data-lab-close]")?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  lab.querySelectorAll("[data-lab-jump]").forEach((b) => b.addEventListener("click", () => { dialog.close(); go(Number(b.dataset.labJump)); }));
  sync();
}
