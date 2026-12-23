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
  initPageGradient();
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

// Sample one continuous ramp across the scrollable height, including the footer.
function initPageGradient() {
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const footer = document.querySelector(".site-footer");
  const stops = [[0,36,0,0],[.24,93,4,35],[.42,136,12,57],
    [.72,247,176,190],[.9,254,232,236],[1,252,248,249]];
  const colors = document.body.dataset.colors?.split(" ");
  if (colors?.length === stops.length) {
    colors.forEach((hex, i) => {
      stops[i] = [stops[i][0], ...hex.slice(1).match(/../g).map(pair => parseInt(pair, 16))];
    });
  }
  function sample(t) {
    const i = stops.findIndex(([at]) => at >= t);
    if (i <= 0) return stops[0].slice(1);
    const a = stops[i-1], b = stops[i];
    return a.slice(1).map((v,k) => Math.round(v + (b[k+1]-v)*(t-a[0])/(b[0]-a[0])));
  }
  // Find the black/white contrast crossover once for this palette.
  let split = .552;
  if (colors) {
    let left = 0, right = 1;
    for (let i = 0; i < 20; i++) {
      split = (left + right) / 2;
      const [r,g,b] = sample(split).map(v => v <= 10 ? v / 3294.6 : ((v / 255 + .055) / 1.055) ** 2.4);
      if (.2126*r + .7152*g + .0722*b < .1791) left = split;
      else right = split;
    }
  }
  let frame = 0;
  function paint() {
    frame = 0;
    // Finish as the footer enters view, allowing room on short pages.
    const travel = root.scrollHeight - root.clientHeight;
    const range = Math.max(travel * .5, travel - (footer?.offsetHeight || 0));
    const p = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
    const t = scheme.matches ? 1-p : p;
    // Narrow the visible range where the foreground changes polarity.
    const span = Math.min(.095, 1 - p, Math.abs(t - split) * .52);
    const low = sample(Math.max(0,t-span)), high = sample(Math.min(1,t+span));
    const rgb = c => "rgb(" + c.join(" ") + ")";
    const [top,bottom] = scheme.matches ? [high,low] : [low,high];
    root.style.setProperty("--page-top", rgb(top));
    root.style.setProperty("--page-bottom", rgb(bottom));
    const drift=Math.min(.22,Math.abs(t-split)*.42,(1-p)*.6);
    root.style.setProperty("--bloom",rgb(sample(t<split?Math.min(split-.01,t+drift):Math.max(split+.01,t-drift))));
    const tone = t < split ? "deep" : "pale";
    if (root.dataset.ramp !== tone) root.dataset.ramp = tone;
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("pageshow", schedule);
  scheme.addEventListener("change", paint);
  paint();
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.body);
}
