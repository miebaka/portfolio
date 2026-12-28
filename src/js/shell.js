/* Site chrome: motion preference, Index dialog, masthead, reading progress, print. */
import { playCue } from "./sound.js";
import { STOPS, createRamp, css } from "./ramp.js";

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
  initPageGradient();
}

export function initIndex() {
  const dialog = document.getElementById("site-index");
  if (!dialog?.showModal) return;
  const opener = document.querySelector("[data-index-open]");
  opener?.addEventListener("click", (e) => { dialog.showModal(); opener.setAttribute("aria-expanded", "true"); playCue("open", e); });
  dialog.querySelector("[data-index-close]")?.addEventListener("click", (e) => { playCue("close", e); dialog.close(); });
  dialog.addEventListener("cancel", (e) => playCue("close", e));
  dialog.addEventListener("click", (e) => { if (e.target === dialog) { playCue("close", e); dialog.close(); } });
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
  document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", async () => {
    /* Lazy images below the fold would otherwise print as blanks. */
    const images = [...document.querySelectorAll("main img")];
    images.forEach((img) => { img.loading = "eager"; });
    await Promise.race([Promise.allSettled(images.map((img) => img.decode())), new Promise((done) => setTimeout(done, 4000))]);
    print();
  }));
}

/* Paint one continuous ramp across the scrollable height, ending as the footer arrives. */
function initPageGradient() {
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const footer = document.querySelector(".site-footer");
  const colors = document.body.dataset.colors?.split(" ");
  const ramp = createRamp(colors?.length === STOPS.length ? colors : undefined);
  let range = 0, frame = 0, stale = true, last = "";
  const measure = () => {
    stale = false;
    const travel = root.scrollHeight - root.clientHeight;
    range = Math.max(travel * .5, travel - (footer?.offsetHeight || 0));   /* leaves room on short pages */
  };
  const paint = () => {
    frame = 0;
    if (stale) measure();
    const progress = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
    const p = ramp.paint(progress, scheme.matches);
    const next = [css(p.top), css(p.bottom), css(p.bloom)];
    if (next.join() === last) return;   /* most frames near the ends change nothing */
    last = next.join();
    ["--page-top", "--page-bottom", "--bloom"].forEach((name, i) => root.style.setProperty(name, next[i]));
    if (root.dataset.ramp !== p.tone) root.dataset.ramp = p.tone;
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
  const remeasure = () => { stale = true; schedule(); };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", remeasure);
  addEventListener("pageshow", remeasure);
  scheme.addEventListener("change", schedule);
  paint();
  if ("ResizeObserver" in window) new ResizeObserver(remeasure).observe(document.body);
}
