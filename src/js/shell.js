/* Site chrome: motion preference, Index dialog, masthead, reading progress, print. */
import { playCue } from "./sound.js";
import { mastheadSurface, STOPS, createRamp, css, luminance } from "./ramp.js";

const KEY = "motion-preference";
const MODES = ["system", "full", "reduce"];
const root = document.documentElement;

export function initPreferences() {
  const captionControls = document.querySelectorAll("[data-caption-toggle]");
  const setCaptions = large => {
    root.toggleAttribute("data-large-captions", large);
    captionControls.forEach(input => { input.checked = large; });
  };
  try { setCaptions(localStorage.getItem("large-captions") === "true"); } catch {}
  captionControls.forEach(input => input.addEventListener("change", () => {
    setCaptions(input.checked);
    try { localStorage.setItem("large-captions", String(input.checked)); } catch {}
  }));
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
  const opener = document.querySelector("[data-index-open]");
  if (!dialog?.showModal || !opener) return;
  const closeButton = dialog.querySelector("[data-index-close]");
  let timer = 0;
  /* The page is clipped in its own coordinates, so the window needs the scroll position. Scrolling is locked meanwhile. */
  const measure = () => {
    const r = document.body.getBoundingClientRect();
    document.body.style.setProperty("--window-top", `${Math.max(0, -r.top)}px`);
    document.body.style.setProperty("--window-bottom", `${Math.max(0, r.bottom - innerHeight)}px`);
  };
  const settle = () => { clearTimeout(timer); if (!dialog.open) root.removeAttribute("data-index"); };
  opener.addEventListener("click", (e) => {
    if (dialog.open) return;
    clearTimeout(timer);
    measure();
    if (!root.dataset.index) root.dataset.index = "ready";
    dialog.showModal();
    opener.setAttribute("aria-expanded", "true");
    // Commit the closed pose before changing the shared transition state.
    dialog.getBoundingClientRect();
    root.dataset.index = "open";
    closeButton?.focus({ preventScroll: true });
    playCue("open", e);
  });
  /* Closing is immediate for the keyboard and assistive technology; CSS plays the exit afterwards. */
  const close = (e) => { if (dialog.open) { playCue("close", e); dialog.close(); } };
  closeButton?.addEventListener("click", close);
  dialog.addEventListener("cancel", (e) => playCue("close", e));
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(e);
  });
  dialog.addEventListener("close", () => {
    root.dataset.index = "ready";
    opener.setAttribute("aria-expanded", "false");
    opener.focus({ preventScroll: true });
    clearTimeout(timer);
    if (root.dataset.motion === "reduced") settle(); else timer = setTimeout(settle, 480);
  });
  addEventListener("resize", () => { if (dialog.open) measure(); });
  addEventListener("pageshow", () => { if (dialog.open) dialog.close(); });
}

/* The masthead tucks away on the way down and returns on the way up. */
export function initMasthead() {
  const bar = document.querySelector(".masthead");
  if (!bar) return;
  const wide = matchMedia("(min-width: 56em)");
  const reading = Boolean(document.querySelector(".chapters, .article-body"));
  let last = scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    const down = y > last + 4, up = y < last - 4;
    if ((wide.matches && !reading) || y < 80 || up || bar.querySelector(":focus-visible")) bar.classList.remove("is-tucked");
    else if (down) bar.classList.add("is-tucked");
    if (down || up) last = y;
  };
  wide.addEventListener("change", update);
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
  const bar = document.querySelector(".masthead");
  let barHeight = 0;
  const ramp = createRamp(colors?.length === STOPS.length ? colors : undefined);
  let range = 0, frame = 0, stale = true, last = "";
  const measure = () => {
    stale = false;
    barHeight = bar?.offsetHeight || 0;
    const travel = root.scrollHeight - root.clientHeight;
    range = Math.max(travel * .5, travel - (footer?.offsetHeight || 0));   /* leaves room on short pages */
  };
  const paint = () => {
    frame = 0;
    if (stale) measure();
    const progress = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
    const p = ramp.paint(progress, scheme.matches);
    if (bar) {
      const nav = mastheadSurface(p, scrollY, barHeight);
      bar.style.setProperty("--nav-tint", css(nav.tint));
      bar.style.setProperty("--nav-alpha", Math.round(nav.alpha * 100) + "%");
      bar.style.setProperty("--nav-blur", nav.blur + "px");
    }
    // Keep full-strength type through the middle of the ramp.
    if (document.body.dataset.page === "home") {
      const values = [p.top, p.bottom, p.bloom].map(luminance);
      const quiet = Math.max(...values) < .065 || Math.min(...values) > .55;
      root.style.setProperty("--heading-quiet", quiet ? "color-mix(in srgb, currentColor 78%, transparent)" : "currentColor");
    }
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
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(remeasure);
    observer.observe(document.body);
    if (bar) observer.observe(bar);
  }
}
