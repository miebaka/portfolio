/* Site chrome: motion preference, Index dialog, masthead, reading progress, print. */
const KEY = "motion-preference";
const MODES = ["system", "full", "reduce"];
const root = document.documentElement;

export function initPreferences() {
  let mode = "system";
  try { const v = localStorage.getItem(KEY); if (MODES.includes(v)) mode = v; } catch {}
  const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const darkQuery = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    root.dataset.theme = darkQuery.matches ? "dark" : "light";
    root.dataset.motion = mode === "reduce" || (mode === "system" && reduceQuery.matches) ? "reduced" : "full";
    document.querySelectorAll("[data-motion-set]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.motionSet === mode)));
    document.querySelectorAll("button[data-motion]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.motion === mode)));
  };
  document.querySelectorAll("button[data-motion]").forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.motion;
    try { localStorage.setItem(KEY, mode); } catch {}
    apply();
  }));
  reduceQuery.addEventListener("change", apply);
  darkQuery.addEventListener("change", apply);
  apply();
}

export function initIndex() {
  const dialog = document.getElementById("site-index");
  if (!dialog?.showModal) return;
  const opener = document.querySelector("[data-index-open]");
  opener?.addEventListener("click", () => { dialog.showModal(); opener.setAttribute("aria-expanded", "true"); });
  dialog.querySelector("[data-index-close]")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { opener?.setAttribute("aria-expanded", "false"); opener?.focus(); });
  dialog.querySelectorAll(".index__links a").forEach((a) => a.addEventListener("click", () => dialog.close()));
}

/* The masthead tucks away on the way down and returns on the way up. */
export function initMasthead() {
  const bar = document.querySelector(".masthead");
  if (!bar) return;
  let last = scrollY, ticking = false;
  bar.classList.toggle("is-solid", scrollY > 8);
  const update = () => {
    ticking = false;
    const y = scrollY;
    bar.classList.toggle("is-solid", y > 8);
    const down = y > last + 4, up = y < last - 4;
    if (y < 80 || up || bar.contains(document.activeElement)) bar.classList.remove("is-tucked");
    else if (down) bar.classList.add("is-tucked");
    if (down || up) last = y;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
}

/* Thin reading bar on case studies and essays. */
export function initProgress() {
  const target = document.querySelector(".chapters, .article-body");
  if (!target) return;
  if (CSS.supports("animation-timeline: scroll()")) { document.body.classList.add("has-native-progress"); }
  const bar = document.createElement("div");
  bar.className = "progress-bar";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  if (document.body.classList.contains("has-native-progress")) return;
  let frame = 0;
  const update = () => {
    frame = 0;
    const r = target.getBoundingClientRect(), d = r.height - innerHeight;
    bar.style.transform = `scaleX(${d > 0 ? Math.max(0, Math.min(1, -r.top / d)) : 0})`;
  };
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  update();
}

export function initPrint() {
  document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => print()));
}
