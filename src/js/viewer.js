/* Full-screen image viewer for case studies: arrow keys, tap or button to zoom. */

/* The largest file in whichever format the browser already chose for the page. */
const bestSource = (image) => {
  const shown = image.currentSrc || image.src;
  const type = shown.match(/\.(avif|webp|jpe?g|png)(?=\?|$)/i)?.[0];
  const sets = [...(image.closest("picture")?.querySelectorAll("source") || []), image].map((el) => el.srcset || "");
  const set = type && sets.find((s) => s.includes(type));
  return set ? set.split(",").at(-1).trim().split(/\s+/u)[0] : shown;
};

export function initViewer() {
  if (typeof HTMLDialogElement === "undefined") return;
  const figures = [...document.querySelectorAll("main figure.shot")].filter((figure) => figure.querySelector("img"));
  if (!figures.length) return;

  const dialog = document.createElement("dialog");
  dialog.className = "media-inspector";
  dialog.setAttribute("aria-labelledby", "media-inspector-title");
  dialog.innerHTML = `
    <div class="media-inspector__bar">
      <h2 class="sr-only" id="media-inspector-title">Project image viewer</h2>
      <p class="media-inspector__count" aria-live="polite"></p>
      <div><button type="button" data-media-previous aria-label="Previous image">←</button><button type="button" data-media-next aria-label="Next image">→</button><button type="button" data-media-zoom aria-pressed="false">Zoom</button><button type="button" class="media-inspector__close" aria-label="Close image viewer">Close</button></div>
    </div>
    <div class="media-inspector__stage" tabindex="0" role="region" aria-label="Image"><img alt=""></div>
    <p class="media-inspector__caption"></p>`;
  document.body.append(dialog);
  const display = dialog.querySelector("img");
  const stage = dialog.querySelector(".media-inspector__stage");
  const caption = dialog.querySelector(".media-inspector__caption");
  const count = dialog.querySelector(".media-inspector__count");
  const close = dialog.querySelector(".media-inspector__close");
  const zoomButton = dialog.querySelector("[data-media-zoom]");
  let active = 0;
  let returnTo = null;

  const zoom = (on, event) => {
    const before = display.getBoundingClientRect();
    const x = event ? (event.clientX - before.left) / before.width : .5, y = event ? (event.clientY - before.top) / before.height : .5;
    stage.classList.toggle("is-zoomed", on);
    zoomButton.setAttribute("aria-pressed", String(on));
    if (on) stage.scrollTo({ left: display.offsetWidth * x - stage.clientWidth / 2, top: display.offsetHeight * y - stage.clientHeight / 2, behavior: "instant" });
  };
  const show = (index) => {
    active = (index + figures.length) % figures.length;
    const image = figures[active].querySelector("img");
    zoom(false);
    display.src = bestSource(image);
    display.alt = image.alt;
    display.width = image.getAttribute("width") || image.naturalWidth;
    display.height = image.getAttribute("height") || image.naturalHeight;
    caption.textContent = figures[active].querySelector("figcaption p")?.textContent.trim() || image.alt;
    count.textContent = `${active + 1} of ${figures.length}`;
  };
  figures.forEach((figure, index) => {
    const media = figure.querySelector("picture, img");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shot__inspect";
    button.setAttribute("aria-label", `Inspect image: ${figure.querySelector("img").alt}`);
    media.before(button);
    button.append(media);
    button.addEventListener("click", () => {
      returnTo = button;
      dialog.showModal();
      show(index);
      close.focus();
    });
  });
  close.addEventListener("click", () => dialog.close());
  zoomButton.addEventListener("click", () => zoom(!stage.classList.contains("is-zoomed")));
  display.addEventListener("click", (event) => zoom(!stage.classList.contains("is-zoomed"), event));
  dialog.querySelector("[data-media-previous]").addEventListener("click", () => show(active - 1));
  dialog.querySelector("[data-media-next]").addEventListener("click", () => show(active + 1));
  dialog.addEventListener("keydown", (event) => {
    /* While zoomed, arrows pan the focused image instead. */
    if (stage.classList.contains("is-zoomed") && event.target === stage) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(active + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  dialog.addEventListener("close", () => returnTo?.focus());
}
