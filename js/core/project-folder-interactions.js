/* Folder rack: hover, focus or a first tap opens one folder and slides the
   folders after it aside; a click or second tap enters the case study.
   Hit-testing reads the logical layout, never the DOM or a mid-animation
   transform, so the folder under the pointer is always the one you get. */
const PITCH = [44, 120];

export function initProjectFolderInteractions() {
  document.querySelectorAll(".project-folder-stack__cards").forEach(initRack);
}

function initRack(list) {
  const items = [...list.children];
  const n = items.length;
  if (n < 2) return;
  let active = -1, pitch = 72, w = 400, touch = false, busy = false;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "reduced";

  const measure = () => {
    w = items[0].offsetWidth;
    pitch = Math.max(PITCH[0], Math.min(PITCH[1], (list.clientWidth - 2 * w) / (n - 2 || 1)));
    list.style.setProperty("--pitch", pitch + "px");
    list.style.setProperty("--rack-w", (n - 2) * pitch + 2 * w + 8 + "px");
  };
  const layout = (a) => {
    active = a;
    items.forEach((li, i) => {
      li.style.setProperty("--x", i * pitch + (a >= 0 && i > a ? w - pitch : 0) + "px");
      li.classList.toggle("is-active", i === a);
    });
    list.classList.toggle("has-active", a >= 0);
  };
  const indexAt = (x) => {
    const lastLeft = (n - 1) * pitch + (active >= 0 && active < n - 1 ? w - pitch : 0);
    if (active < 0) {
      const i = Math.floor(x / pitch);
      return i < n - 1 ? Math.max(0, i) : x < (n - 1) * pitch + w ? n - 1 : -1;
    }
    const left = active * pitch, right = left + w;
    if (x < left) return Math.max(0, Math.floor(x / pitch));
    if (x < right) return active;
    if (active === n - 1) return -1;
    const j = active + 1 + Math.floor((x - right) / pitch);
    return j < n - 1 ? j : x < lastLeft + w ? n - 1 : -1;
  };
  const localX = (e) => e.clientX - list.getBoundingClientRect().left + list.scrollLeft;

  let frame = 0, px = 0;
  list.addEventListener("pointermove", (e) => {
    touch = e.pointerType === "touch";
    if (touch) return;
    px = localX(e);
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const i = indexAt(px);
      if (i !== active) layout(i);
    });
  });
  list.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") layout(-1); });
  list.addEventListener("pointerdown", (e) => { touch = e.pointerType === "touch"; });

  const enter = (i, newTab) => {
    const href = items[i]?.querySelector("a")?.href;
    if (!href || busy) return;
    if (newTab) return void open(href, "_blank", "noopener");
    busy = true;
    layout(i);
    list.classList.add("is-opening");
    items[i].classList.add("is-going");
    setTimeout(() => { location.href = href; }, reduced() ? 0 : 450);
  };
  list.addEventListener("click", (e) => {
    if (!e.detail) return;                              /* keyboard activation: the native link navigates */
    const i = indexAt(localX(e));
    if (i < 0) return;
    if (touch && i !== active) return layout(i);        /* first tap opens, second enters */
    enter(i, e.metaKey || e.ctrlKey);
  });
  items.forEach((li, i) => li.querySelector("a").addEventListener("focus", () => layout(i)));
  list.addEventListener("focusout", (e) => { if (!list.contains(e.relatedTarget)) layout(-1); });
  addEventListener("pageshow", () => {                  /* back button restores a clean rack */
    busy = false;
    list.classList.remove("is-opening");
    items.forEach((li) => li.classList.remove("is-going"));
    layout(-1);
  });

  measure();
  layout(-1);
  new ResizeObserver(() => { measure(); layout(active); }).observe(list);
  list.dataset.rack = "ready";
}
