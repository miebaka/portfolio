/* Interactive name-shaped dot matrix sampled from the authored signature. */
const SVG_SRC = "/assets/images/miebaka-joshua-script-name.svg";
const SVG_RATIO = 280 / 705.67;
// Responsive sampling keeps narrow, handwritten strokes legible on mobile.
const MIN_PITCH = 3;
const MAX_PITCH = 6;
const RADIUS = 112;
const STEP = 1000 / 60;
const WAVE_SPEED = .48;
const WAVE_WIDTH = 32;
const WAVE_LIFE = 580;

function enhanceFooterSignature(host) {
  const canvas = document.createElement("canvas");
  canvas.className = "hero-signature__canvas";
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  if (!context) return;
  host.append(canvas);
  const setInteractive = active => {
    if (active) {
      host.setAttribute("role", "button");
      host.setAttribute("tabindex", "0");
      host.setAttribute("aria-label", "Ripple the signature. Move your pointer, tap, or press Enter or Space.");
      host.removeAttribute("aria-hidden");
    } else {
      host.removeAttribute("role");
      host.removeAttribute("tabindex");
      host.removeAttribute("aria-label");
      host.setAttribute("aria-hidden", "true");
    }
  };
  const pointer = { x: -9999, y: -9999, active: false };
  let points = [], width = 0, height = 0, frame = 0, running = false, enabled = false, generation = 0;
  let restColor, activeColor, lastTime = 0, accumulator = 0;
  let waves = [], pitch = MAX_PITCH, dot = pitch * .46;
  const imagePromise = loadImage();
  imagePromise.catch(() => {});

  function loadImage() { return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = SVG_SRC;
  }); }

  function readColors() {
    const probe = document.createElement("span");
    probe.hidden = true;
    probe.style.color = "var(--hero-signature-active)";
    host.append(probe);
    restColor = getComputedStyle(host).color;
    activeColor = getComputedStyle(probe).color;
    probe.remove();
    if (!running && points.length) drawStatic();
  }

  async function rebuild() {
    const current = ++generation;
    width = Math.max(1, Math.round(host.clientWidth));
    height = Math.max(1, Math.round(host.clientHeight));
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    readColors();
    let image;
    try { image = await imagePromise; } catch { return; }
    if (current !== generation) return;
    const sample = document.createElement("canvas");
    sample.width = width;
    sample.height = height;
    const sampleContext = sample.getContext("2d", { willReadFrequently: true });
    const markWidth = Math.min(width, height / SVG_RATIO);
    // The former text headline occupied 98.5% of its available width.
    // A small motion gutter keeps the same optical scale without distortion.
    const inset = Math.max(1, Math.min(width, height) * .01);
    const safeWidth = Math.min(width - inset * 2, (height - inset * 2) / SVG_RATIO);
    const markHeight = safeWidth * SVG_RATIO;
    if (safeWidth <= 0) return;
    pitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, markWidth / 120));
    dot = pitch * .46;
    sampleContext.drawImage(image, (width - safeWidth) / 2, (height - markHeight) / 2, safeWidth, markHeight);
    const pixels = sampleContext.getImageData(0, 0, width, height).data;
    const next = [];
    for (let y = pitch / 2; y < height; y += pitch) {
      for (let x = pitch / 2; x < width; x += pitch) {
        const alpha = pixels[(Math.round(y) * width + Math.round(x)) * 4 + 3];
        if (alpha > 32) next.push({ homeX: x, homeY: y, x, y, vx: 0, vy: 0 });
      }
    }
    points = next;
    if (!points.length) return;
    host.classList.toggle("is-enhanced", enabled);
    setInteractive(enabled);
    if (!running) drawStatic();
  }

  function draw(now) {
    if (!running) return;
    const elapsed = lastTime ? Math.min(50, now - lastTime) : STEP;
    lastTime = now;
    accumulator += elapsed;
    let unsettled = false;
    waves = waves.filter(wave => now - wave.time < WAVE_LIFE);
    while (accumulator >= STEP) {
      for (const point of points) {
        const dx = point.x - pointer.x, dy = point.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        const proximity = pointer.active && distance < RADIUS ? 1 - distance / RADIUS : 0;
        if (proximity) {
          const force = proximity * proximity * 1.25;
          point.vx += dx / distance * force;
          point.vy += dy / distance * force;
        }
        for (const wave of waves) {
          const wx = point.homeX - wave.x, wy = point.homeY - wave.y;
          const d = Math.hypot(wx, wy) || 1;
          const age = Math.max(0, now - wave.time);
          const envelope = Math.max(0, 1 - Math.abs(d - age * WAVE_SPEED) / WAVE_WIDTH);
          const force = envelope * envelope * (1 - age / WAVE_LIFE) * wave.force;
          point.vx += wx / d * force;
          point.vy += wy / d * force;
        }
        point.vx = (point.vx + (point.homeX - point.x) * .09) * .84;
        point.vy = (point.vy + (point.homeY - point.y) * .09) * .84;
        point.x += point.vx;
        point.y += point.vy;
      }
      accumulator -= STEP;
    }
    context.clearRect(0, 0, width, height);
    for (const point of points) {
      const displacement = Math.hypot(point.x - point.homeX, point.y - point.homeY);
      const speed = Math.hypot(point.vx, point.vy);
      unsettled ||= displacement > .16 || speed > .08;
      const energy = Math.min(1, (displacement + speed * 2) / 16);
      context.fillStyle = energy > .08 ? activeColor : restColor;
      const size = dot * (1 + energy * .55);
      context.fillRect(point.x - size / 2, point.y - size / 2, size, size);
    }
    if (!pointer.active && !unsettled && !waves.length) {
      running = false;
      lastTime = accumulator = 0;
      for (const point of points) { point.x = point.homeX; point.y = point.homeY; point.vx = point.vy = 0; }
      drawStatic();
      return;
    }
    frame = requestAnimationFrame(draw);
  }
  function drawStatic() {
    context.clearRect(0, 0, width, height);
    context.fillStyle = restColor;
    for (const point of points) context.fillRect(point.homeX - dot / 2, point.homeY - dot / 2, dot, dot);
  }
  const wake = () => { if (enabled && !running) { running = true; frame = requestAnimationFrame(draw); } };
  const start = () => { enabled = true; canvas.hidden = false; if (points.length) { host.classList.add("is-enhanced"); setInteractive(true); } drawStatic(); if (pointer.active) wake(); };
  const stop = () => { enabled = false; setInteractive(false); running = false; pointer.active = false; waves = []; lastTime = accumulator = 0; cancelAnimationFrame(frame); for (const point of points) { point.x = point.homeX; point.y = point.homeY; point.vx = point.vy = 0; } };
  const onPointerMove = event => {
    const rect = host.getBoundingClientRect();
    if (!enabled || event.pointerType === "touch") return;
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
    wake();
  };
  const onPointerLeave = () => { pointer.active = false; wake(); };
  const ripple = (x, y, force = 3) => {
    if (!enabled) return;
    waves.push({ x, y, force, time: performance.now() });
    if (waves.length > 5) waves.shift();
    wake();
  };
  const onPointerDown = event => {
    const bounds = host.getBoundingClientRect();
    ripple(event.clientX - bounds.left, event.clientY - bounds.top, event.pointerType === "touch" ? 4 : 3);
  };
  const onPointerUp = () => { pointer.active = false; wake(); };
  const onKeyDown = event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    ripple(width * .5, height * .5, 4);
    pointer.active = false;
    wake();
  };
  if (!("ResizeObserver" in window)) { canvas.remove(); return; }
  const resizeObserver = new ResizeObserver(rebuild);
  const mutationObserver = new MutationObserver(readColors);
  host.addEventListener("pointermove", onPointerMove, { passive: true });
  host.addEventListener("pointerdown", onPointerDown, { passive: true });
  host.addEventListener("pointerup", onPointerUp, { passive: true });
  host.addEventListener("pointercancel", onPointerUp, { passive: true });
  host.addEventListener("keydown", onKeyDown);
  host.addEventListener("pointerleave", onPointerLeave);
  resizeObserver.observe(host);
  mutationObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  rebuild();
  return {
    start() { start(); },
    stop() { stop(); canvas.hidden = true; host.classList.remove("is-enhanced"); context.clearRect(0, 0, width, height); },
    static() { stop(); canvas.hidden = true; host.classList.remove("is-enhanced"); },
    destroy() {
      stop(); generation++; resizeObserver.disconnect(); mutationObserver.disconnect();
      host.removeEventListener("pointermove", onPointerMove); host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointerdown", onPointerDown); host.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("pointercancel", onPointerUp); host.removeEventListener("keydown", onKeyDown);
      host.removeAttribute("role"); host.removeAttribute("tabindex");
      host.setAttribute("aria-hidden", "true"); host.removeAttribute("aria-label");
      host.classList.remove("is-enhanced"); canvas.remove();
    }
  };
}

export function createFooterSignatureController(host, {
  document: doc = document,
  enhance = enhanceFooterSignature,
  IntersectionObserver: Observer = globalThis.IntersectionObserver,
} = {}) {
  let enhanced, visible = false, destroyed = false;
  const root = doc.documentElement;
  const forceStatic = doc.defaultView?.location?.search.includes("visual-static=1") || false;
  const reducedQuery = doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");
  const reduced = () => root?.dataset.motion === "reduced" ||
    reducedQuery?.matches === true;
  const sync = () => {
    if (destroyed) return;
    // Leave the authored SVG fallback intact when motion is reduced before first paint.
    if (!enhanced && (!visible || forceStatic || reduced())) return;
    enhanced ||= enhance(host);
    if (forceStatic || reduced()) { enhanced?.static?.(); return; }
    if (visible && !doc.hidden) enhanced?.start(); else enhanced?.stop();
  };
  const onVisibility = () => sync();
  if (!Observer) return { destroy() {} };
  doc.addEventListener("visibilitychange", onVisibility);
  const observer = new Observer(([entry]) => { visible = Boolean(entry?.isIntersecting); sync(); }, { threshold: .01 });
  const motionObserver = root && typeof MutationObserver !== "undefined"
    ? new MutationObserver(sync) : null;
  motionObserver?.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  reducedQuery?.addEventListener?.("change", sync);
  observer.observe(host);
  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      observer.disconnect();
      motionObserver?.disconnect();
      reducedQuery?.removeEventListener?.("change", sync);
      doc.removeEventListener("visibilitychange", onVisibility);
      enhanced?.destroy();
      enhanced = null;
    }
  };
}

export function initFooterSignature() {
  const host = document.querySelector(".hero-signature");
  if (!host) return;
  const controller = createFooterSignatureController(host);
  addEventListener("pagehide", (event) => {
    if (!event.persisted) controller.destroy();
  });
  return controller;
}
