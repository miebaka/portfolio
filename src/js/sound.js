/* The Tactile Archive. Sound is a separate, opt-in enhancement: no autoplay,
   hover, focus or scroll sounds, and never a dependency of an interaction. */
export const SOUND_FILES = Object.freeze({
  select: "select.mp3",
  open: "open.mp3",
  close: "close.mp3",
  transition: "transition.mp3",
  switch: "switch.mp3",
  success: "success.mp3",
  signature: "signature.mp3",
});
export const SOUND_PREFERENCE = "portfolio-sound-v1";
const NAVIGATION_CUE = "portfolio-sound-navigation-v1";

const volume = .78;
const gap = 90;

/* Dependency injection keeps the audio lifecycle testable without a browser. */
export function createSoundEngine({
  createContext = () => new (globalThis.AudioContext || globalThis.webkitAudioContext)(),
  fetchClip = async (name) => {
    const response = await fetch(new URL("./sound/" + SOUND_FILES[name], import.meta.url), { credentials: "same-origin" });
    if (!response.ok) throw new Error("Sound unavailable");
    return response.arrayBuffer();
  },
  visible = () => document.visibilityState !== "hidden",
  now = () => performance.now(),
} = {}) {
  let enabled = false, context, master, active, revision = 0, last = -Infinity;
  let resumePromise;
  const bytes = new Map(), decoded = new Map(), decoding = new Map();

  const fetchOne = (name) => {
    if (!bytes.has(name)) {
      const task = Promise.resolve().then(() => fetchClip(name)).catch(() => {
        bytes.delete(name); return null;
      });
      bytes.set(name, task);
    }
    return bytes.get(name);
  };
  const prime = () => { if (enabled) Object.keys(SOUND_FILES).forEach(fetchOne); };
  const decode = (name) => {
    if (!context) return Promise.resolve(null);
    if (decoded.has(name)) return Promise.resolve(decoded.get(name));
    if (!decoding.has(name)) {
      const current = context;
      const task = fetchOne(name).then((data) => data && enabled && current === context
        ? current.decodeAudioData(data.slice(0)) : null).then((buffer) => {
        if (buffer && current === context) decoded.set(name, buffer);
        return buffer;
      }).catch(() => null).finally(() => decoding.delete(name));
      decoding.set(name, task);
    }
    return decoding.get(name);
  };
  const stopActive = () => {
    if (!active) return;
    const source = active; active = null;
    try { source.stop(); } catch {}
    try { source.disconnect(); } catch {}
  };

  function stop() { revision++; stopActive(); }
  function setEnabled(value) {
    enabled = Boolean(value);
    if (enabled) prime();
    else stop();
  }

  /* Called only during trusted user input. Pre-decode every short cue to make
     a subsequent click (including navigation) synchronous when possible. */
  function unlock() {
    if (!enabled || !visible()) return null;
    try {
      if (!context) {
        context = createContext();
        master = context.createGain();
        master.gain.value = volume;
        master.connect(context.destination);
      }
      if (context.state === "suspended" && !resumePromise) {
        resumePromise = Promise.resolve(context.resume()).catch(() => {}).finally(() => { resumePromise = null; });
      }
      Object.keys(SOUND_FILES).forEach(decode);
      return context;
    } catch { return null; }
  }

  function play(name, { gesture = false } = {}) {
    if (!enabled || !visible() || !Object.hasOwn(SOUND_FILES, name)) return;
    if (gesture) unlock();
    if (!context || !master || now() - last < gap && name !== "signature") return;
    const request = ++revision, requested = now();
    const start = (buffer) => {
      /* Do not replay a stale cue after a slow fetch, tab switch, mute, or
         subsequent action. Signature may take a little longer on first opt-in. */
      if (!buffer || request !== revision || !enabled || !visible() || context.state !== "running"
        || now() - requested > (name === "signature" ? 1800 : 450)) return;
      try {
        stopActive();
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(master);
        source.onended = () => { if (active === source) active = null; try { source.disconnect(); } catch {} };
        active = source;
        source.start();
        last = now();
      } catch { stopActive(); }
    };
    if (context.state === "running" && decoded.has(name)) start(decoded.get(name));
    else Promise.all([decode(name), resumePromise]).then(([buffer]) => start(buffer)).catch(() => {});
  }
  return { setEnabled, unlock, play, stop, get enabled() { return enabled; } };
}

let engine = null, arrivalAudio = null;
const stopArrival = () => {
  if (!arrivalAudio) return;
  const audio = arrivalAudio; arrivalAudio = null;
  try { audio.pause(); } catch {}
};

/* An explicitly chosen project link hands off its cue to the arriving document.
   This avoids cutting off the sound as the old document is replaced. A browser
   that denies playback on arrival remains silent; nothing is replayed later. */
function consumeNavigationCue() {
  let cue;
  try {
    cue = JSON.parse(sessionStorage.getItem(NAVIGATION_CUE) || "null");
    sessionStorage.removeItem(NAVIGATION_CUE);
  } catch { return; }
  if (!engine?.enabled || !cue || cue.path !== location.pathname + location.search
    || Math.abs(Date.now() - cue.time) > 3500 || document.hidden) return;
  try {
    if (performance.getEntriesByType("navigation")[0]?.type !== "navigate") return;
    const audio = new Audio(new URL("./sound/" + SOUND_FILES.transition, import.meta.url));
    arrivalAudio = audio;
    audio.volume = volume;
    audio.addEventListener("ended", () => { if (arrivalAudio === audio) arrivalAudio = null; }, { once: true });
    audio.play().catch(() => { if (arrivalAudio === audio) stopArrival(); });
  } catch { stopArrival(); }
}

export const playCue = (name, event) => {
  /* Trusted events only; async confirmation is explicitly sent by the form. */
  if (event && !event.isTrusted) return;
  if (engine?.enabled) stopArrival();
  engine?.play(name, { gesture: Boolean(event?.isTrusted) });
};

export function initSound() {
  if (!(globalThis.AudioContext || globalThis.webkitAudioContext)) return;
  const controls = [...document.querySelectorAll("[data-sound-toggle]")];
  if (!controls.length) return;
  const read = () => { try { return localStorage.getItem(SOUND_PREFERENCE) === "on"; } catch { return false; } };
  engine = createSoundEngine();
  const set = (on) => {
    engine.setEnabled(on);
    if (!on) stopArrival();
    controls.forEach((button) => { button.setAttribute("aria-pressed", String(on)); button.title = on ? "Mute interaction sounds" : "Enable interaction sounds"; });
  };
  set(read());
  consumeNavigationCue();
  controls.forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", (event) => {
      if (!event.isTrusted) return;
      const on = !engine.enabled;
      try { localStorage.setItem(SOUND_PREFERENCE, on ? "on" : "off"); } catch {}
      set(on);
      if (on) playCue("signature", event);
    });
  });
  /* A saved opt-in survives navigation, but nothing plays until an intended action.
     Preparing on input also makes asynchronous contact confirmation possible. */
  const prepare = (event) => { if (event.isTrusted && !event.repeat && engine.enabled) engine.unlock(); };
  document.addEventListener("pointerdown", prepare, { passive: true, capture: true });
  document.addEventListener("keydown", prepare, { capture: true });
  document.addEventListener("click", prepare, { capture: true });
  addEventListener("storage", (event) => { if (event.key === SOUND_PREFERENCE || event.key === null) set(read()); });
  addEventListener("pageshow", (event) => { if (event.persisted) set(read()); });
  addEventListener("pagehide", () => { engine.stop(); stopArrival(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { engine.stop(); stopArrival(); } });

  /* Native links and View Transitions remain untouched; never delay navigation
     for audio. Record only a trusted, same-tab project navigation. */
  document.addEventListener("click", (event) => {
    if (!engine?.enabled || !event.isTrusted || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest("a.folder__link, a.hero__tile[data-art], a.next--work, a.next[aria-label^='Next case study:']");
    if (!link || link.target && link.target !== "_self" || link.hasAttribute("download")) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || destination.pathname === location.pathname) return;
    try { sessionStorage.setItem(NAVIGATION_CUE, JSON.stringify({ path: destination.pathname + destination.search, time: Date.now() })); }
    catch { playCue("transition", event); }
  });
}
