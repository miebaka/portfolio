/* Hero form and surface-aware masthead. Entirely local DOM/canvas reads:
   no screenshots, external requests, trackers, or continuous animation loop. */
export function initLivingHorizon() {
  const hero = document.querySelector(".home-landing--gradient");
  const horizon = hero?.querySelector(".home-landing__gradient");
  if (!horizon || horizon.querySelector(".hero-form")) return;
  const form = document.createElement("div");
  form.className = "hero-form";
  form.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 3; i++) {
    const layer = document.createElement("span");
    layer.className = "hero-form__layer";
    form.append(layer);
  }
  horizon.append(form);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let frame = 0, x = .5;
  const allowed = () => fine.matches && !motion.matches && document.documentElement.dataset.motion !== "reduced";
  const reset = () => {
    cancelAnimationFrame(frame); frame = 0;
    horizon.style.removeProperty("--horizon-x");
    horizon.style.removeProperty("--form-x");
  };
  hero.addEventListener("pointermove", event => {
    if (!allowed() || event.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    x = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)));
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!allowed()) return reset();
      horizon.style.setProperty("--horizon-x", (40 + x * 20).toFixed(2) + "%");
      horizon.style.setProperty("--form-x", ((x - .5) * 10).toFixed(2) + "px");
    });
  }, { passive: true });
  hero.addEventListener("pointerleave", reset);
  motion.addEventListener("change", reset);
  fine.addEventListener("change", reset);
  new MutationObserver(() => { if (!allowed()) reset(); }).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-motion"]
  });
}

const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const luminance = rgb => rgb.reduce((sum, value, i) => {
  const v = value / 255;
  return sum + [0.2126, 0.7152, 0.0722][i] * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
}, 0);
const contrast = (a, b) => {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
};
const rgb = c => "rgb(" + c.map(v => Math.round(clamp(v, 0, 255))).join(", ") + ")";
function splitTopLevel(value) {
  const parts = [];
  let depth = 0, start = 0;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === "(") depth++;
    else if (value[i] === ")") depth--;
    else if (value[i] === "," && depth === 0) {
      parts.push(value.slice(start, i).trim()); start = i + 1;
    }
  }
  parts.push(value.slice(start).trim());
  return parts;
}
function accessiblePair(color, dark, light, previousMode) {
  // Aim slightly above AAA to allow 8-bit CSS rounding. Prefer the actual
  // surface color; shade it only where neither palette ink can meet 7:1.
  const candidates = [
    { mode: "dark", ink: light, end: [0, 0, 0] },
    { mode: "light", ink: dark, end: [255, 255, 255] }
  ].map(option => {
    let background = color;
    if (contrast(background, option.ink) < 7.1) {
      let lo = 0, hi = 1;
      for (let i = 0; i < 12; i++) {
        const t = (lo + hi) / 2;
        if (contrast(mix(color, option.end, t), option.ink) >= 7.1) hi = t;
        else lo = t;
      }
      background = mix(color, option.end, hi);
    }
    return { ...option, background, cost: distance(color, background) };
  });
  candidates.sort((a, b) => (a.cost - b.cost) || (contrast(b.background, b.ink) - contrast(a.background, a.ink)));
  const preferred = candidates.find(candidate => candidate.mode === previousMode);
  return preferred && preferred.cost <= candidates[0].cost + 12 ? preferred : candidates[0];
}
export function initAdaptiveMasthead() {
  const header = document.querySelector("header.site-nav[data-mount='nav']");
  if (!header || !document.elementsFromPoint) return;
  const forced = matchMedia("(forced-colors: active)");
  const chip = document.createElement("canvas");
  chip.width = chip.height = 1;
  const context = chip.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  const colors = new Map(), ramps = new Map(), images = new WeakMap();
  let frame = 0, timer = 0, lastTime = -Infinity, previous = null;
  function parseColor(value) {
    value = value.trim();
    if (!value) return null;
    if (colors.has(value)) return colors.get(value);
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "#010203";
    context.fillStyle = value;
    if (context.fillStyle === "#010203" && value !== "#010203") {
      context.fillStyle = "#040506"; context.fillStyle = value;
      if (context.fillStyle === "#040506") return null;
    }
    context.fillRect(0, 0, 1, 1);
    const pixel = [...context.getImageData(0, 0, 1, 1).data];
    if (colors.size > 512) colors.clear();
    colors.set(value, pixel);
    return pixel;
  }
  function gradientStops(value) {
    if (ramps.has(value)) return ramps.get(value);
    const match = /^linear-gradient\((.*)\)$/.exec(value);
    if (!match) return null;
    const parts = splitTopLevel(match[1]);
    // Browsers may omit the default 180deg direction when serializing.
    const direction = parts[0];
    if (/^(?:(?:180deg|to bottom)(?:\s+in\s+\w+)?|in\s+\w+(?:\s+(?:180deg|to bottom))?)$/.test(direction)) parts.shift();
    else if (!/\s+(-?[\d.]+)%$/.test(direction)) return null;
    const stops = parts.map(part => {
      const stop = /^(.*?)\s+(-?[\d.]+)%$/.exec(part);
      if (!stop) return null;
      const color = parseColor(stop[1]);
      return color && color[3] === 255 ? { color: color.slice(0, 3), at: Number(stop[2]) / 100 } : null;
    });
    if (stops.length < 2 || stops.some(s => !s)) return null;
    if (ramps.size > 16) ramps.clear();
    ramps.set(value, stops);
    return stops;
  }
  function gradientAt(value, rect, y) {
    const stops = gradientStops(value);
    if (!stops || rect.height <= 0) return null;
    const at = clamp((y - rect.top) / rect.height);
    if (at <= stops[0].at) return stops[0].color;
    for (let i = 1; i < stops.length; i++) {
      if (at <= stops[i].at) {
        const a = stops[i - 1], b = stops[i];
        return mix(a.color, b.color, clamp((at - a.at) / Math.max(.0001, b.at - a.at)));
      }
    }
    return stops.at(-1).color;
  }
  function imageAt(element, style, rect, x, y) {
    if (!element.complete || !element.naturalWidth || !element.naturalHeight) return null;
    const src = element.currentSrc || element.src;
    if (!src || new URL(src, location.href).origin !== location.origin) return null;
    let cached = images.get(element);
    if (!cached || cached.src !== src) {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 32;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return null;
        ctx.drawImage(element, 0, 0, 32, 32);
        cached = { src, pixels: ctx.getImageData(0, 0, 32, 32).data };
      } catch { cached = { src, pixels: null }; }
      images.set(element, cached);
    }
    if (!cached.pixels || rect.width <= 0 || rect.height <= 0) return null;
    let w = rect.width, h = rect.height;
    if (style.objectFit === "cover" || style.objectFit === "contain" || style.objectFit === "scale-down" || style.objectFit === "none") {
      let scale = style.objectFit === "cover" ? Math.max(w / element.naturalWidth, h / element.naturalHeight) :
        style.objectFit === "none" ? 1 : Math.min(w / element.naturalWidth, h / element.naturalHeight);
      if (style.objectFit === "scale-down") scale = Math.min(1, scale);
      w = element.naturalWidth * scale; h = element.naturalHeight * scale;
    }
    const position = style.objectPosition.split(/\s+/);
    const offset = (s, remaining) => s?.endsWith("%") ? parseFloat(s) / 100 * remaining : s?.endsWith("px") ? parseFloat(s) : remaining / 2;
    const u = (x - rect.left - offset(position[0], rect.width - w)) / w;
    const v = (y - rect.top - offset(position[1], rect.height - h)) / h;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return null;
    const i = (Math.floor(v * 32) * 32 + Math.floor(u * 32)) * 4;
    return cached.pixels[i + 3] > 245 ? [...cached.pixels.slice(i, i + 3)] : null;
  }
  function sample(x, y, fallback, styles) {
    const stack = document.elementsFromPoint(x, y);
    let translucent = [];
    for (const element of stack) {
      if (element === header || header.contains(element) || !element.closest("main, footer")) continue;
      let style = styles.get(element);
      if (!style) { style = getComputedStyle(element); styles.set(element, style); }
      if (Number(style.opacity) === 0 || style.visibility === "hidden") continue;
      let base = null;
      if (element instanceof HTMLImageElement) base = imageAt(element, style, element.getBoundingClientRect(), x, y);
      if (!base && style.backgroundImage.startsWith("linear-gradient(")) base = gradientAt(style.backgroundImage, element.getBoundingClientRect(), y);
      if (!base) {
        const color = parseColor(style.backgroundColor);
        if (color && color[3] === 255) base = color.slice(0, 3);
        else if (color && color[3] > 0) translucent.push(color);
      }
      if (base) {
        for (const overlay of translucent.reverse()) base = mix(base, overlay.slice(0, 3), overlay[3] / 255);
        return base;
      }
    }
    for (const overlay of translucent.reverse()) fallback = mix(fallback, overlay.slice(0, 3), overlay[3] / 255);
    return fallback;
  }
  function dominant(samples) {
    // A spatial majority/medoid, not a naive average of unrelated project colors.
    const clusters = samples.map(center => {
      const members = samples.filter(c => distance(c, center) <= 38);
      return { center, count: members.length,
        color: center.map((_, i) => members.reduce((sum, c) => sum + c[i], 0) / members.length) };
    });
    clusters.sort((a, b) => b.count - a.count ||
      (previous ? distance(a.color, previous.source) - distance(b.color, previous.source) : 0));
    const best = clusters[0];
    const old = previous && clusters.find(c => distance(c.color, previous.source) < 22 && c.count >= best.count * .8);
    return (old || best).color;
  }
  function update() {
    frame = 0; timer = 0; lastTime = performance.now();
    if (forced.matches) {
      header.removeAttribute("data-surface-adaptive"); previous = null; return;
    }
    if (document.querySelector(".site-index:not([hidden])")) return;
    const rect = header.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const body = getComputedStyle(document.body);
    const theme = document.documentElement.dataset.theme;
    const dark = parseColor(body.getPropertyValue("--ref-midnight"))?.slice(0, 3) || [7, 17, 43];
    const light = parseColor(body.getPropertyValue("--ref-paper"))?.slice(0, 3) || [248, 249, 252];
    const page = parseColor(body.getPropertyValue("--paper"))?.slice(0, 3) || (theme === "dark" ? dark : light);
    const hero = document.querySelector(".home-landing--gradient");
    const fallback = hero && hero.getBoundingClientRect().top <= rect.bottom && scrollY < 2 ?
      (parseColor(body.getPropertyValue("--hero-inverse"))?.slice(0, 3) || (theme === "dark" ? light : dark)) : page;
    const styles = new Map(), samples = [];
    for (const row of [.28, .72]) {
      const y = clamp(rect.top + rect.height * row, 0, innerHeight - 1);
      for (const column of [.07, .22, .36, .5, .64, .78, .93]) {
        const x = clamp(rect.left + rect.width * column, 0, innerWidth - 1);
        samples.push(sample(x, y, fallback, styles));
      }
    }
    const source = dominant(samples);
    const pair = accessiblePair(source, dark, light, previous?.mode);
    if (previous && previous.mode === pair.mode && distance(previous.background, pair.background) < 2) return;
    header.style.setProperty("--nav-adaptive-bg", rgb(pair.background));
    header.style.setProperty("--nav-adaptive-ink", rgb(pair.ink));
    header.style.setProperty("--nav-logo-filter", pair.mode === "dark" ? "brightness(0) invert(1)" : "brightness(0)");
    header.setAttribute("data-surface-adaptive", pair.mode);
    previous = { ...pair, source };
  }
  function schedule() {
    if (frame || timer) return;
    const remaining = 45 - (performance.now() - lastTime);
    if (remaining > 0) timer = setTimeout(() => { timer = 0; frame = requestAnimationFrame(update); }, remaining);
    else frame = requestAnimationFrame(update);
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });
  addEventListener("pageshow", schedule);
  document.addEventListener("load", schedule, true);
  document.fonts?.ready.then(schedule);
  forced.addEventListener("change", schedule);
  new MutationObserver(() => { previous = null; schedule(); }).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-theme"]
  });
  const index = document.getElementById("site-index");
  if (index) new MutationObserver(schedule).observe(index, { attributes: true, attributeFilter: ["hidden"] });
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.querySelector("main") || document.body);
  update();
}
